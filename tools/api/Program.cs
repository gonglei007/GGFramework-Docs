using System.Text.Json;
using System.Text.Encodings.Web;
using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
const string root = "architecture/api";

static Dictionary<string,string> Baseline(string folder)
{
    var files = Directory.EnumerateFiles(folder, "*.txt").Append(Path.Combine(folder, "index.json"));
    return files.ToDictionary(p => Path.GetFileName(p), p => File.ReadAllText(p).ReplaceLineEndings("\n"));
}

static Dictionary<string,string> Generate(string parent, string? headRef)
{
    var packages = Inventory.Load(parent, headRef);
    var data = Surface.Generate(packages);
    var files = new Dictionary<string,string>();
    var index = packages.OrderBy(p => p.Id, StringComparer.Ordinal).ThenBy(p => p.Assembly, StringComparer.Ordinal).Select(p =>
    {
        var surface = data[p.Assembly];
        var file = p.Assembly + ".txt";
        files.Add(file, string.Concat(surface.Lines.Select(line => line + "\n")));
        return new { id = p.Id, assembly = p.Assembly, namespaces = surface.Namespaces,
            forwardedNamespaces = surface.ForwardedNamespaces, file, signatures = surface.Lines.Count };
    }).ToArray();
    files.Add("index.json", JsonSerializer.Serialize(index, new JsonSerializerOptions
        { WriteIndented = true, Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping }).ReplaceLineEndings("\n") + "\n");
    Console.WriteLine($"{packages.Select(p => p.Id).Distinct().Count()} packages, {data.Count} assemblies, {index.Sum(x => x.signatures)} API declarations");
    return files;
}

if (args is ["--test"]) { Tests.Run(); return 0; }
if (args is ["--compare", var old])
{
    Difference.Print(Baseline(old), Baseline(root));
    return 0;
}
if (args.Length is < 1 or > 3 || args[0] is not ("--check" or "--heads" or "--write") ||
    (args.Length == 3 && args[0] != "--heads"))
    throw new ArgumentException("Run in Docs: dotnet run --project tools/api -- --test | --compare OLD_DIR | --write [PARENT] | --check [PARENT] | --heads [PARENT] [REF]");

var current = Generate(args.ElementAtOrDefault(1) ?? "..", args[0] == "--heads" ? args.ElementAtOrDefault(2) ?? "HEAD" : null);
if (args[0] == "--write")
{
    Directory.CreateDirectory(root);
    foreach (var (file, content) in current) File.WriteAllText(Path.Combine(root,file), content);
    return 0;
}
return Difference.Print(Baseline(root), current) ? 1 : 0;

static class Difference
{
    public static bool Print(Dictionary<string,string> before, Dictionary<string,string> after)
    {
        int removed = 0, added = 0, changed = 0;
        foreach (var key in before.Keys.Union(after.Keys).Order(StringComparer.Ordinal))
        {
            var left = before.GetValueOrDefault(key);
            var right = after.GetValueOrDefault(key);
            if (left == right) continue;
            changed++;
            if (key == "index.json") { Console.WriteLine("API index changed"); continue; }
            Console.WriteLine($"@@ {key} @@");
            var a = left?.Split('\n', StringSplitOptions.RemoveEmptyEntries) ?? [];
            var b = right?.Split('\n', StringSplitOptions.RemoveEmptyEntries) ?? [];
            foreach (var line in a.Except(b)) { removed++; Console.WriteLine("- " + line); }
            foreach (var line in b.Except(a)) { added++; Console.WriteLine("+ " + line); }
        }
        Console.WriteLine($"API diff: -{removed} potentially breaking, +{added} added, {changed} changed files");
        return changed > 0;
    }
}
