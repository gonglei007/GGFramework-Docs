// Separate Windows acceptance Player. Never add this interrupted-exit probe to a product.
using System;
using System.Collections;
using System.IO;
using System.Linq;
using GGFramework.GGNetwork.Transport;
using UnityEngine;

public sealed class TransportAcceptance : MonoBehaviour
{
    // The shared TransportAcceptanceEditor validates these serialized fields.
    public string endpointSetting;
    public int requestTimeout;
    public GameObject legacyPrefab;
    const int Size = 524288;

    public static string Arg(string name)
    {
        var args = Environment.GetCommandLineArgs();
        int index = Array.IndexOf(args, name);
        if (index < 0 || index + 1 >= args.Length) throw new ArgumentException(name);
        return args[index + 1];
    }

    static void Require(bool condition, string reason)
    {
        if (condition) return;
        Application.Quit(1);
        throw new InvalidOperationException(reason);
    }

    static bool Complete(string path)
    {
        var bytes = File.ReadAllBytes(path);
        return bytes.Length == Size && bytes.All(value => value == 97);
    }

    IEnumerator Start()
    {
        var root = Arg("--fixture");
        var endpoint = Arg("--transport-url");
        Require(Application.isBatchMode && !Application.isEditor && new Uri(endpoint).IsLoopback, "fixture only");
        var file = Path.Combine(root, "catalog.dat");
        var report = Path.Combine(root, "events.txt");
        string[] Parts() => Directory.GetFiles(root, ".ggdownload-*.part");
        bool Old() => File.ReadAllText(file) == "old catalog";
        void Mark(string message) => File.AppendAllText(report, message + "\n");
        using var client = new FileDownloadClient(maxRetries: 0);
        int callbacks = 0;
        if (Arg("--phase") == "interrupt")
        {
            Require(!File.Exists(file) && Parts().Length == 0, "new fixture");
            File.WriteAllText(file, "old catalog");
            using (var held = File.Open(file, FileMode.Open, FileAccess.Read, FileShare.Read))
            {
                var blocked = client.Download(endpoint + "/blob", file,
                    complete: url => { if (url == null) callbacks++; });
                yield return new WaitUntil(() => blocked.IsDone);
                Require(callbacks == 1 && Old() && Parts().Length == 0, "locked destination");
                Mark("locked destination preserved");
            }

            // The response has closed. Interrupt before File.Replace, bypassing normal cleanup.
            var pending = client.Download(endpoint + "/blob", file, total: length =>
            {
                var part = Parts().Single();
                Require(length == Size && Old() && Complete(part), "closed complete scratch");
                Mark("interrupted before commit");
                // Let the parent interrupt only this disposable Player, never another Unity process.
                System.Threading.Thread.Sleep(30000);
                Require(false, "Parent missed the interruption window");
            });
            // Keep the client alive until the callback. Exiting this iterator would dispose it.
            yield return new WaitUntil(() => pending.IsDone);
            Require(false, "Transfer ended without the interruption");
            yield break;
        }

        // This host exclusively owns the unique, per-run directory and its previous process has exited.
        Require(Arg("--phase") == "restart" && Old() && Parts().Length == 1 && Complete(Parts()[0]),
            "preserved old file after process exit");
        File.Move(Parts()[0], Path.Combine(root, "quarantined.bin"));
        Mark("orphan isolated by owner");
        using var peer = new FileDownloadClient(maxRetries: 0);
        var first = client.Download(endpoint + "/slow", file);
        var collision = peer.Download(endpoint + "/blob", file,
            complete: url => { if (url == null) callbacks++; });
        yield return new WaitUntil(() => collision.IsDone);
        Require(callbacks == 1 && !first.IsDone && Old() && first.Cancel(), "path reservation");
        yield return new WaitUntil(() => first.IsDone);
        Require(Old() && Parts().Length == 0, "cancel cleanup");
        Mark("collision rejected and reservation released");
        var retry = peer.Download(endpoint + "/blob", file,
            complete: url => { if (url == endpoint + "/blob") callbacks++; });
        yield return new WaitUntil(() => retry.IsDone);
        Require(callbacks == 2 && Complete(file) && Parts().Length == 0, "retry commit");
        Mark("retry committed");
        Application.Quit(0);
    }
}
