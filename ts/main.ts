import * as Strudel from "@strudel/web";
import * as SoundFonts from "./soundfonts/index";
import "~/css/style.css";
import { Elm } from "~/elm/Main.elm";
import * as Sounds from "./sounds.ts";

const app = Elm.Main.init({
  node: document.querySelector("#elm-app"),
});

Strudel.initStrudel({
  prebake: async () => {
    SoundFonts.registerSoundfonts();
    await Strudel.samples("github:tidalcycles/dirt-samples");
    await Strudel.samples(
      "https://raw.githubusercontent.com/felixroos/dough-samples/main/vcsl.json",
    );
    await Strudel.samples("github:bubobubobubobubo/dough-waveforms");
  },
}).then(async (repl) => {
  repl.setCps(1);
  await Strudel.loadWorklets(); // needed for supersaw
  console.log("hello");
  app.ports.ready.send(null);
});

app.ports.outgoing.subscribe(({ tag, data }) => {
  switch (tag) {
    case "PLAY":
      // browsers need this to happen after a click or key press
      Strudel.getAudioContext().resume();
      Sounds.make(data).play();
      break;

    case "STOP":
      Strudel.hush();
      Strudel.resetGlobalEffects();
      break;

    default:
      exhaustive("❌ Unknown tag from Elm:", tag);
      break;
  }
});

const exhaustive = (msg: string, supriseCase: never) => {
  console.error(msg, supriseCase);
};
