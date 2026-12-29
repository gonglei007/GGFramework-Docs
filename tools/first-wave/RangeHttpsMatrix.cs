using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using GGFramework.GGNetwork.Transport;
using NUnit.Framework;

// Opt-in public network matrix. Each sample has a fresh client and scratch file.
public sealed class RangeHttpsMatrix
{
    public static IEnumerable<TestCaseData> Samples()
    {
        for (int round = 1; round <= 10; ++round)
            foreach (var host in new[] { "example.com", "example.org" })
                yield return new TestCaseData(host, round).SetName($"RangeHttps_{host}_{round:D2}");
    }

    [TestCaseSource(nameof(Samples))]
    public async Task Fetch(string host, int round)
    {
        string scratch = Path.GetTempFileName();
        var elapsed = Stopwatch.StartNew();
        try
        {
            using var transport = new RangeTransport();
            await transport.ReceiveAsync(new Uri("https://" + host + "/"), scratch,
                0, -1, 65536, 25, CancellationToken.None);
            StringAssert.Contains("Example Domain", File.ReadAllText(scratch));
        }
        finally
        {
            TestContext.Out.WriteLine($"sample={round} host={host} elapsedMs={elapsed.ElapsedMilliseconds}");
            File.Delete(scratch);
        }
    }
}
