using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using NUnit.Framework;
using GGFramework.GGNetwork.Transport;

public sealed class RangeCases
{
    private string file;
    private Uri server;
    private RangeTransport transport;
    [SetUp] public void Setup()
    {
        file = Path.GetTempFileName();
        File.WriteAllText(file, "abc");
        server = new Uri(Environment.GetEnvironmentVariable("R4_HTTP"));
        transport = new RangeTransport();
    }
    [TearDown] public void Cleanup()
    {
        transport.Dispose();
        File.Delete(file);
    }
    private Task Get(string path, CancellationToken token = default, int timeout = 10) =>
        transport.ReceiveAsync(new Uri(server, path), file, 3, 6, 6, timeout, token);

    [TestCase("resume","abcdef")]
    [TestCase("ignore","UVWXYZ")]
    public async Task CommitResponse(string route, string expected)
    {
        await Get(route);
        Assert.AreEqual(expected,File.ReadAllText(file));
    }
    [TestCase("bad",206,true)]
    [TestCase("416",416,true)]
    [TestCase("429",429,false)]
    [TestCase("503",503,false)]
    [TestCase("stall",0,false)]
    public async Task RejectResponse(string route,int status,bool discard)
    {
        try { await Get(route,default,2); Assert.Fail("Expected transfer failure"); }
        catch (TransferFailure e)
        {
            Assert.AreEqual(status,e.Status);
            Assert.AreEqual(discard,e.DiscardPartial);
            if (status==429 || status==503) Assert.AreEqual(TimeSpan.FromSeconds(3),e.RetryAfter);
            Assert.AreEqual("abc",File.ReadAllText(file));
        }
    }
    [Test] public async Task CancelOutstanding()
    {
        using var cts = new CancellationTokenSource(200);
        try { await Get("stall",cts.Token); Assert.Fail("Expected cancel"); }
        catch (OperationCanceledException) { Assert.IsTrue(cts.IsCancellationRequested); }
        Assert.AreEqual("abc",File.ReadAllText(file));
    }
    [Test] public async Task DefaultHttps()
    {
        await transport.ReceiveAsync(new Uri("https://example.org/"),file,0,-1,65536,25,CancellationToken.None);
        StringAssert.Contains("Example Domain", File.ReadAllText(file));
    }
}
