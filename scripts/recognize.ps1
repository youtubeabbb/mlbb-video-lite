param([string]$Wav, [string]$Out)
Add-Type -ReferencedAssemblies System.Speech -TypeDefinition @'
using System;
using System.Text;
using System.Threading;
using System.Speech.Recognition;
public static class Rec {
  public static string Run(string wav) {
    var sb = new StringBuilder();
    using (var r = new SpeechRecognitionEngine(new System.Globalization.CultureInfo("en-US"))) {
      r.LoadGrammar(new DictationGrammar());
      r.SetInputToWaveFile(wav);
      r.EndSilenceTimeout = TimeSpan.FromMilliseconds(200);
      var done = new ManualResetEvent(false);
      r.SpeechRecognized += (s, e) => {
        var res = e.Result;
        double baseT = res.Audio != null ? res.Audio.AudioPosition.TotalSeconds : 0;
        for (int i = 0; i < res.Words.Count; i++) {
          try {
            var a = res.GetAudioForWordRange(res.Words[i], res.Words[i]);
            sb.AppendLine((baseT + a.AudioPosition.TotalSeconds).ToString("F3", System.Globalization.CultureInfo.InvariantCulture) + "\t" +
                          a.Duration.TotalSeconds.ToString("F3", System.Globalization.CultureInfo.InvariantCulture) + "\t" + res.Words[i].Text);
          } catch { }
        }
      };
      r.RecognizeCompleted += (s, e) => done.Set();
      r.RecognizeAsync(RecognizeMode.Multiple);
      done.WaitOne();
    }
    return sb.ToString();
  }
}
'@
[System.IO.File]::WriteAllText($Out, [Rec]::Run($Wav))
