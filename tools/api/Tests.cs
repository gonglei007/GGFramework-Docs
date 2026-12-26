static class Tests
{
    static void Require(bool condition, string message)
    {
        if (!condition) throw new InvalidDataException(message);
    }

    public static void Run()
    {
        const string before = """
            namespace Sample {
            public abstract partial class Service<T> : System.IDisposable where T : class
            {
                public void Dispose() {}
                public int Current { get; private set; }
                public int this[int index] => 123;
                protected virtual void Work(ref T data, int count = 5) { }
                public void Work(string text) { }
                public event System.Action Changed;
                protected sealed class Nested { public const int Key = 4; }
                private class Hidden { public int Secret; }
                private string PrivateField;
            }
            public partial class Service<T> { public string Extra; }
            public interface IExample { int Value { get; } void Run(); }
            public delegate void Callback(int i);
            public enum Choice : byte { One = 4, Two }
            internal class Internal { public int PublicField; }
            public class Auto {}
            #if UNITY_ANDROID
            public class Mobile {}
            #endif
            #if !PACKAGE
            public class HostOnly {}
            #endif
            }
            """;
        const string after = """
            namespace Sample {
            public sealed class Service<T> : System.IDisposable where T : struct
            {
                public void Dispose() {}
                public int Current { get; set; }
                public int this[int index] => 999;
                public void Work(out T data, int count = 6) { data = default; }
                public event System.Action Changed;
                public sealed class Nested { public const int Key = 4; }
                public string Extra;
            }
            public interface IExample { int Value { get; } }
            public delegate string Callback(int i);
            public enum Choice : byte { One = 5, Two }
            public class Auto { private Auto() {} }
            }
            """;
        var sample = Surface.Generate([
            new("a", "before", ["PACKAGE"], new() { ["before.cs"] = before }),
            new("b", "facade", [], new() { ["forward.cs"] = "using Sample;\n[assembly:System.Runtime.CompilerServices.TypeForwardedTo(typeof(Service<>))]" }),
            new("c", "tools", [], new() { ["editor.cs"] = "public class Tool {}" }, EditorOnly: true)
        ]);
        var old = sample["before"].Lines;
        var modified = Surface.Generate([new("a", "after", [], new() { ["after.cs"] = after })])["after"].Lines;
        var removed = old.Except(modified).ToArray();
        foreach (var fragment in new[] {
            "public abstract class Sample.Service<T> : System.IDisposable where T : class", ".Current { get; }",
            "protected virtual void Sample.Service<T>.Work(ref T data, int count = 5)", ".Work(string text)",
            "protected sealed class Sample.Service<T>.Nested", ".IExample.Run()", "delegate void Sample.Callback(int i)",
            "Choice.Two = 5", "Sample.Auto.Auto()", "[Android] public class Sample.Mobile" })
            Require(removed.Any(line => line.Contains(fragment, StringComparison.Ordinal)), "Missing change: " + fragment);
        Require(old.Intersect(modified).Count(x => x.Contains("this[int index]") || x.Contains(".Changed") ||
            x.Contains(".Extra") || x.Contains(".Key = 4")) == 4, "Dropped unchanged indexer, event or field");
        Require(!old.Any(x => x.Contains("Secret") || x.Contains("PrivateField") || x.Contains("PublicField")
            || x.Contains("HostOnly") || x.Contains("Choice.Choice(")), "Non-public implementation leaked");
        Require(sample["facade"].Lines.SetEquals(["forward Sample.Service<>"]) &&
            sample["facade"].ForwardedNamespaces.SetEquals(["Sample"]), "Type forwarding was lost");
        Require(sample["tools"].Lines.Contains("[Editor] public class Tool"), "Editor assembly leaked");
        var original = new Dictionary<string,string> { ["fixture.txt"] = "Same\nRemoved(int)\n" };
        Require(!Difference.Print(original, original), "Stable baseline reported as changed");
        Require(Difference.Print(original, new() { ["fixture.txt"] = "Same\nRemoved(string)\n" }), "Signature drift ignored");
        Require(Difference.Print(original, new()), "Missing assembly ignored");
        Require(Difference.Print(new(), original), "New assembly ignored");
        Console.WriteLine("API tests passed");
    }
}
