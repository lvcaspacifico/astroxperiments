import { defineToolbarApp } from "astro/toolbar";

const motivationalMessages = [
  "You're doing great!",
  "Keep up the good work!",
  "You're awesome!",
  "You're a star!",
];

export default defineToolbarApp({
    init(canvas, app) {
      
      app.onToggled(({ state }) => {
         if(state === true){
            console.log("App has been turned on 🔛")
            console.log(state)
            const h1s = document.querySelectorAll("h1")
            console.log(`Found ${h1s.length} h1 headers`)
         } else {
            console.log("App has been turned off 📴")
         }
      });

    },
});