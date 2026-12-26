using System.Diagnostics;
using System.Formats.Tar;
using System.Text.Json;
using System.Text.RegularExpressions;

record Package(string id, string repo, string revision, AssemblySource[] assemblies);
record AssemblySource(string name, string source);
record Sources(string Id, string Assembly, string[] Defines, Dictionary<string,string> Files, bool EditorOnly = false);

static class Inventory
{
    const string Network = "GGNetwork/Assets/Scripts/GGNetwork/";
    const string UI = "GGUI/Assets/Scripts/GGUI/";

    // These three packages are produced by export scripts from selected host sources.
    // Never run code from the upstream repos. Fail closed when the export recipe changes.
    record Export(string Script, string Hash, string Root, Func<string,bool> Include);
    static readonly Dictionary<string, Export> Exports = new()
    {
        ["GGFramework.GGNetwork.Runtime"] = new("transport", "20465b4eda5f4add50196b5a5b9870b393dd9c57",
            Network + "HTTP/", path => path == "HttpRequestDriver.cs" || Regex.IsMatch(path, "^Raw/[^/]+[.]cs$")),
        ["GGFramework.GGNetwork.HttpDns"] = new("httpdns", "7ddcd0f1aa3980bc5b90167cb6caa969605b430d",
            Network + "HTTPDNS/Runtime/", path => path is "HttpDnsResolver.cs" or "RawHttpDnsProvider.cs"),
        ["GGFramework.GGUI.Runtime"] = new("hosted", "74966d5dbc0c905668a6b25f99f8b1112cdc0482", UI,
            path => path.StartsWith("Abstraction/", StringComparison.Ordinal) || path.StartsWith("Hosting/", StringComparison.Ordinal) || path.StartsWith("Implementation/UGUI/", StringComparison.Ordinal)
                || path is "UIBase.cs" or "UIComponent.cs" or "UIDialog.cs" or "UILoading.cs" or "UIPage.cs"
                    or "UIWaiting.cs" or "UIWindow.cs" or "Adaptors/TextAdaptor.cs" or "Bridge/IFunction.cs"
                    or "Systems/UISystem.cs" or "Utils/UIAnimationClipEvent.cs")
    };

    static Process Git(string repo, params string[] args)
    {
        var start = new ProcessStartInfo("git") { RedirectStandardOutput = true, WorkingDirectory = repo };
        foreach (var arg in args) start.ArgumentList.Add(arg);
        return Process.Start(start)!;
    }

    static string Resolve(string repo, string revision)
    {
        using var git = Git(repo, "rev-parse", "--verify", "--end-of-options", revision);
        var sha = git.StandardOutput.ReadToEnd().Trim();
        git.WaitForExit();
        if (git.ExitCode != 0 || !Regex.IsMatch(sha, "^[a-f0-9]{40}$"))
            throw new InvalidDataException($"Cannot resolve {repo} {revision}");
        return sha;
    }

    // Read a Git tree without checkout or extracting the archive onto disk.
    static Dictionary<string,string> Read(string repo, string sha, string folder, string asmdef)
    {
        var files = new Dictionary<string,string>();
        using var git = Git(repo, "archive", "--format=tar", sha, "--", folder, asmdef);
        using var tar = new TarReader(git.StandardOutput.BaseStream);
        while (tar.GetNextEntry() is { } entry)
        {
            if (Path.GetExtension(entry.Name) is not (".cs" or ".asmdef" or ".asmref")) continue;
            if (entry.EntryType != TarEntryType.RegularFile)
                throw new InvalidDataException("Unexpected source link " + entry.Name);
            using var reader = new StreamReader(entry.DataStream ?? Stream.Null, leaveOpen: true);
            files.Add(entry.Name, reader.ReadToEnd());
        }
        // TarReader stops before the last block of padding. Drain it before waiting on the child.
        git.StandardOutput.BaseStream.CopyTo(Stream.Null);
        git.WaitForExit();
        if (git.ExitCode != 0 || !files.ContainsKey(asmdef)) throw new InvalidDataException($"Missing {sha}:{asmdef}");
        return files;
    }

    public static Sources[] Load(string parent, string? headRef)
    {
        var graph = JsonDocument.Parse(File.ReadAllText("architecture/framework-architecture.json"));
        var packages = graph.RootElement.GetProperty("packages").Deserialize<Package[]>()!;
        var seen = new HashSet<string>();
        var result = new List<Sources>();
        var revisions = new Dictionary<string,string>();
        foreach (var pkg in packages)
        {
            if (!seen.Add(pkg.id) || pkg.assemblies.Length == 0 || !Regex.IsMatch(pkg.repo, "^(Core|GG[A-Za-z]+)$")
                || !Regex.IsMatch(pkg.revision, "^[a-f0-9]{40}$")) throw new InvalidDataException(pkg.id);
            var repo = Path.Combine(parent, "GGFramework-" + pkg.repo);
            if (headRef != null && !revisions.ContainsKey(repo))
                revisions.Add(repo, Resolve(repo, headRef + "^{commit}"));
            var revision = headRef == null ? pkg.revision : revisions[repo];
            foreach (var asm in pkg.assemblies)
            {
                if (!Regex.IsMatch(asm.name, "^[a-zA-Z0-9_.-]+$")) throw new InvalidDataException(asm.name);
                var prefix = $"https://github.com/gonglei007/GGFramework-{pkg.repo}/blob/{pkg.revision}/";
                if (!asm.source.StartsWith(prefix, StringComparison.Ordinal)) throw new InvalidDataException(asm.source);
                var path = Uri.UnescapeDataString(asm.source[prefix.Length..]);
                var folder = path[..(path.LastIndexOf('/') + 1)];
                Func<string,bool> include = _ => true;
                if (headRef != null && Exports.TryGetValue(asm.name, out var export))
                {
                    var exporter = "Packaging/export-" + export.Script + ".mjs";
                    if (Resolve(repo, revision + ":" + exporter) != export.Hash)
                        throw new InvalidDataException("Review source mapping after change in " + exporter);
                    path = "Packaging/" + asm.name + ".asmdef";
                    folder = export.Root;
                    include = export.Include;
                }
                var files = Read(repo, revision, folder, path);
                var def = JsonDocument.Parse(files[path]).RootElement;
                if (def.GetProperty("name").GetString() != asm.name) throw new InvalidDataException(path);
                var defines = new List<string>();
                if (def.TryGetProperty("versionDefines", out var versions))
                    foreach (var version in versions.EnumerateArray())
                    {
                        if (version.GetProperty("name").GetString() != pkg.id || version.GetProperty("expression").GetString() != "")
                            throw new InvalidDataException("Review conditional version define in " + path);
                        defines.Add(version.GetProperty("define").GetString()!);
                    }
                var platforms = def.TryGetProperty("includePlatforms", out var list) ? list.Deserialize<string[]>()! : [];
                if (platforms is not ([] or ["Editor"]) ||
                    new[] { "defineConstraints", "excludePlatforms" }.Any(k => def.TryGetProperty(k, out var a) && a.GetArrayLength() != 0))
                    throw new InvalidDataException("Review assembly platform selection in " + path);
                var nested = files.Keys.Where(p => p != path && Path.GetExtension(p) is ".asmref" or ".asmdef")
                    .Select(p => p[..(p.LastIndexOf('/') + 1)]).ToArray();
                var code = files.Where(x => x.Key.EndsWith(".cs", StringComparison.Ordinal) && !nested.Any(prefix => x.Key.StartsWith(prefix, StringComparison.Ordinal))
                    && include(x.Key[folder.Length..])).ToDictionary();
                if (code.Count == 0) throw new InvalidDataException("No sources for " + asm.name);
                result.Add(new(pkg.id, asm.name, defines.ToArray(), code, platforms.Length > 0));
            }
        }
        if (result.Count == 0) throw new InvalidDataException("Empty package data");
        return result.ToArray();
    }
}
