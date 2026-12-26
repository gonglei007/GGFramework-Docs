using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

// Build a source-level view. Unity and external packages are not execution dependencies of the scanner.
sealed class Surface
{
    public readonly SortedSet<string> Lines = new(StringComparer.Ordinal);
    public readonly SortedSet<string> Namespaces = new(StringComparer.Ordinal);
    public readonly SortedSet<string> ForwardedNamespaces = new(StringComparer.Ordinal);

    static readonly SymbolDisplayFormat Format = new(
        typeQualificationStyle: SymbolDisplayTypeQualificationStyle.NameAndContainingTypesAndNamespaces,
        genericsOptions: SymbolDisplayGenericsOptions.IncludeTypeParameters | SymbolDisplayGenericsOptions.IncludeVariance
            | SymbolDisplayGenericsOptions.IncludeTypeConstraints,
        memberOptions: SymbolDisplayMemberOptions.IncludeType | SymbolDisplayMemberOptions.IncludeModifiers
            | SymbolDisplayMemberOptions.IncludeAccessibility | SymbolDisplayMemberOptions.IncludeParameters
            | SymbolDisplayMemberOptions.IncludeContainingType | SymbolDisplayMemberOptions.IncludeExplicitInterface
            | SymbolDisplayMemberOptions.IncludeRef | SymbolDisplayMemberOptions.IncludeConstantValue,
        delegateStyle: SymbolDisplayDelegateStyle.NameAndSignature,
        parameterOptions: SymbolDisplayParameterOptions.IncludeParamsRefOut | SymbolDisplayParameterOptions.IncludeName
            | SymbolDisplayParameterOptions.IncludeType | SymbolDisplayParameterOptions.IncludeDefaultValue
            | SymbolDisplayParameterOptions.IncludeExtensionThis,
        kindOptions: SymbolDisplayKindOptions.IncludeTypeKeyword | SymbolDisplayKindOptions.IncludeMemberKeyword,
        miscellaneousOptions: SymbolDisplayMiscellaneousOptions.UseSpecialTypes | SymbolDisplayMiscellaneousOptions.EscapeKeywordIdentifiers
            | SymbolDisplayMiscellaneousOptions.IncludeNullableReferenceTypeModifier | SymbolDisplayMiscellaneousOptions.AllowDefaultLiteral);

    static bool Visible(ISymbol member) => member.DeclaredAccessibility is
        Accessibility.Public or Accessibility.Protected or Accessibility.ProtectedOrInternal;

    static string Namespace(ISymbol symbol) => symbol.ContainingNamespace.IsGlobalNamespace
        ? "" : symbol.ContainingNamespace.ToDisplayString();

    static string Accessor(IMethodSymbol? accessor, ISymbol property, string name)
    {
        if (accessor == null || !Visible(accessor)) return "";
        return (accessor.DeclaredAccessibility == property.DeclaredAccessibility ? "" :
            accessor.DeclaredAccessibility == Accessibility.Protected ? "protected " : "protected internal ")
            + name + "; ";
    }

    static string Signature(ISymbol symbol)
    {
        var signature = symbol.ToDisplayString(Format);
        if (symbol is INamedTypeSymbol type)
        {
            // SymbolDisplay does not emit accessibility or type modifiers for INamedTypeSymbol.
            var access = type.DeclaredAccessibility switch
            {
                Accessibility.Public => "public ",
                Accessibility.Protected => "protected ",
                _ => "protected internal "
            };
            var modifiers = type.TypeKind switch
            {
                TypeKind.Class when type.IsStatic => "static ",
                TypeKind.Class when type.IsAbstract => "abstract ",
                TypeKind.Class when type.IsSealed => "sealed ",
                TypeKind.Struct => (type.IsReadOnly ? "readonly " : "") + (type.IsRefLikeType ? "ref " : ""),
                _ => ""
            };
            signature = access + modifiers + signature;
            var bases = new List<string>();
            if (type.TypeKind == TypeKind.Class && type.BaseType is { SpecialType: not SpecialType.System_Object } parent)
                bases.Add(parent.ToDisplayString(SymbolDisplayFormat.CSharpErrorMessageFormat));
            if (type.EnumUnderlyingType is { SpecialType: not SpecialType.System_Int32 } underlying)
                bases.Add(underlying.ToDisplayString());
            bases.AddRange(type.Interfaces.Select(i => i.ToDisplayString(SymbolDisplayFormat.CSharpErrorMessageFormat)).Order(StringComparer.Ordinal));
            if (bases.Count > 0)
            {
                var constraints = signature.IndexOf(" where ", StringComparison.Ordinal);
                signature = signature.Insert(constraints < 0 ? signature.Length : constraints, " : " + string.Join(", ", bases));
            }
        }
        if (symbol is IPropertySymbol p)
            signature += " { " + Accessor(p.GetMethod, p, "get") + Accessor(p.SetMethod, p, p.SetMethod?.IsInitOnly == true ? "init" : "set") + "}";
        foreach (var attribute in symbol.GetAttributes())
            if (attribute.AttributeClass?.Name is "ObsoleteAttribute" or "FlagsAttribute" or "ConditionalAttribute")
                signature = "[" + attribute + "] " + signature;
        return signature.Replace("\r", "\\r").Replace("\n", "\\n");
    }

    void AddType(INamedTypeSymbol type)
    {
        if (!Visible(type)) return;
        Namespaces.Add(Namespace(type));
        Lines.Add(Signature(type));
        if (type.TypeKind == TypeKind.Delegate) return;
        foreach (var member in type.GetMembers())
        {
            if (!Visible(member) || (type.TypeKind == TypeKind.Enum && member.IsImplicitlyDeclared)) continue;
            if (member is INamedTypeSymbol nested) { AddType(nested); continue; }
            if (member is IMethodSymbol { AssociatedSymbol: not null } or IFieldSymbol { AssociatedSymbol: not null }) continue;
            Lines.Add(Signature(member));
        }
    }

    void Extract(SemanticModel model)
    {
        var unit = model.SyntaxTree.GetCompilationUnitRoot();
        foreach (var decl in unit.DescendantNodes(n => n is CompilationUnitSyntax or BaseNamespaceDeclarationSyntax)
                     .Where(n => n is BaseTypeDeclarationSyntax or DelegateDeclarationSyntax))
            AddType((INamedTypeSymbol)model.GetDeclaredSymbol(decl)!);
        foreach (var attr in unit.AttributeLists.SelectMany(a => a.Attributes))
        {
            if (attr.Name.GetLastToken().ValueText is not ("TypeForwardedTo" or "TypeForwardedToAttribute")) continue;
            var target = attr.DescendantNodes().OfType<TypeOfExpressionSyntax>().Single().Type;
            var type = model.GetTypeInfo(target).Type;
            if (type == null || type.TypeKind == TypeKind.Error) throw new InvalidDataException("Unresolved forwarded type " + target);
            Lines.Add("forward " + type.ToDisplayString(SymbolDisplayFormat.CSharpErrorMessageFormat));
            ForwardedNamespaces.Add(Namespace(type));
        }
    }

    static Dictionary<string,Surface> Scan(Sources[] packages, string[] symbols)
    {
        var results = packages.ToDictionary(p => p.Assembly, _ => new Surface());
        var owners = new Dictionary<SyntaxTree,Surface>();
        foreach (var package in packages)
        {
            if (package.EditorOnly && !symbols.Contains("UNITY_EDITOR")) continue;
            var options = new CSharpParseOptions(LanguageVersion.CSharp9, preprocessorSymbols: symbols.Concat(package.Defines));
            foreach (var (file,text) in package.Files)
            {
                var tree = CSharpSyntaxTree.ParseText(text, options, file);
                foreach (var error in tree.GetDiagnostics().Where(d => d.Severity == DiagnosticSeverity.Error))
                    throw new InvalidDataException(error.ToString());
                owners.Add(tree, results[package.Assembly]);
            }
        }
        var compilation = CSharpCompilation.Create("ApiSnapshot", owners.Keys, new[] { MetadataReference.CreateFromFile(typeof(object).Assembly.Location), MetadataReference.CreateFromFile(typeof(Uri).Assembly.Location) });
        foreach (var (tree, surface) in owners) surface.Extract(compilation.GetSemanticModel(tree));
        return results;
    }

    public static Dictionary<string,Surface> Generate(Sources[] packages)
    {
        var targets = new Dictionary<string,string[]>
        {
            ["Editor"] = ["UNITY_EDITOR", "UNITY_EDITOR_WIN", "UNITY_STANDALONE", "UNITY_STANDALONE_WIN"],
            ["Windows"] = ["UNITY_STANDALONE", "UNITY_STANDALONE_WIN"],
            ["Android"] = ["UNITY_ANDROID"],
            ["iOS"] = ["UNITY_IOS"]
        };
        var results = packages.ToDictionary(p => p.Assembly, _ => new Surface());
        var profiles = new Dictionary<(string asm,string line), List<string>>();
        foreach (var (profile, defines) in targets)
            foreach (var (asm, data) in Scan(packages, [..defines, "UNITY_2017_1_OR_NEWER", "ENABLE_LEGACY_INPUT_MANAGER"]))
            {
                var merged = results[asm];
                merged.Namespaces.UnionWith(data.Namespaces);
                merged.ForwardedNamespaces.UnionWith(data.ForwardedNamespaces);
                foreach (var line in data.Lines)
                {
                    if (!profiles.TryGetValue((asm, line), out var platforms)) profiles.Add((asm, line), platforms = []);
                    platforms.Add(profile);
                }
            }
        foreach (var ((asm,line), platforms) in profiles)
            results[asm].Lines.Add((platforms.Count == targets.Count ? "" : "[" + string.Join(',', platforms) + "] ") + line);
        return results;
    }
}
