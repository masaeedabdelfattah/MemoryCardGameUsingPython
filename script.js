// ---------- DATA ----------
const SECTIONS = [
{t:"Imports and Configuration",about:"The top of the file. It loads the tools and sets colors and folders.",
code:`import os
import random
import sys
import time
import tkinter as tk

import pygame
from PIL import Image, ImageDraw, ImageFilter, ImageTk

BG = "#0f1f2a"
PANEL = "#1e2a3b"
MUTED = "#94a3b8"

HERE = os.path.dirname(os.path.abspath(__file__))
ANIMAL_DIR = os.path.join(HERE, "animals")
SOUND_DIR = os.path.join(HERE, "sounds")

ANIMALS = sorted(
    f[:-4] for f in os.listdir(ANIMAL_DIR)
    if f.lower().endswith(".png")
) if os.path.isdir(ANIMAL_DIR) else []

if len(ANIMALS) < 8:
    sys.exit("Please put the 'animals' folder ...")`,
lines:[["import os / random / sys / time","Built-in modules. os = files and folders, random = shuffling, sys = exit the program, time = timer."],["import tkinter as tk","tkinter makes windows and buttons. We shorten its name to tk."],["import pygame","A library we use only for sound."],["from PIL import ...","Pillow draws and edits pictures (the card art)."],["BG, PANEL, MUTED","Color codes (hex). We name them once and reuse them."],["HERE = os.path.dirname(...)","The folder where this file lives. So the game finds its pictures anywhere."],["ANIMAL_DIR, SOUND_DIR","Paths to the 'animals' and 'sounds' folders."],["ANIMALS = sorted(...)","A list comprehension: it takes every .png file name and removes the last 4 letters ('.png'). 'cat.png' becomes 'cat'."],["if len(ANIMALS) < 8: sys.exit(...)","Hard level needs 8 different animals. If we have fewer, show a message and stop."]],
why:"The game needs its tools, colors and picture list before anything else can run.",
ex:"'cat.png'[:-4] gives 'cat'.",keys:["Imports load tools.","Constants hold fixed values.","sys.exit stops the program safely."]},

{t:"Sound System",about:"Loads short sound files and plays them when something happens.",
code:`pygame.mixer.init()
SOUNDS = {}

for name in ["flip", "match", "wrong", "victory", "lose", "click"]:
    path = os.path.join(SOUND_DIR, name + ".wav")
    if os.path.exists(path):
        try:
            SOUNDS[name] = pygame.mixer.Sound(path)
        except pygame.error:
            print("Cannot load sound:", name)

def play_sound(name, enabled=True):
    if enabled and name in SOUNDS:
        try:
            SOUNDS[name].play()
        except pygame.error:
            pass

def play_background():
    path = os.path.join(SOUND_DIR, "background.mp3")
    if os.path.exists(path):
        pygame.mixer.music.load(path)
        pygame.mixer.music.set_volume(0.25)
        pygame.mixer.music.play(-1)`,
lines:[["pygame.mixer.init()","Turns on the sound system."],["SOUNDS = {}","An empty dictionary. A dictionary stores pairs: name -> sound."],["for name in [...]","Loops over six sound names."],["os.path.exists(path)","Checks the file is really there. No crash if it is missing."],["try / except pygame.error","Try to load. If it fails, handle the error instead of crashing."],["def play_sound(name, enabled=True)","A function. It plays a sound only if sound is ON and the sound was loaded."],["play(-1)","The -1 means repeat forever (background music)."]],
why:"Sounds make the game feel alive. Missing files should never break it.",
ex:"play_sound('flip') plays flip.wav.",keys:["A dictionary maps names to sounds.","try/except prevents crashes.","-1 means loop forever."]},

{t:"Card Art Work",about:"Draws the front and back of each card using Pillow.",
code:`PALETTES = [
    ((255, 224, 238), (255, 160, 200), (236, 72, 153)),
    ((209, 238, 255), (130, 196, 255), (59, 130, 246)),
    ...
]

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

_stickers = {}

def sticker(name):
    if name not in _stickers:
        path = os.path.join(ANIMAL_DIR, name + ".png")
        _stickers[name] = Image.open(path).convert("RGBA")
    return _stickers[name]

def make_face(name, w, h, pal=0):
    k = 4
    W, H = w * k, h * k
    ...
    return img.resize((w, h), Image.LANCZOS)

def make_back(w, h):
    ...`,
lines:[["PALETTES","A list of 8 color sets. Each has top color, bottom color and border color (R, G, B)."],["lerp(a, b, t)","Mixes two colors. t=0 gives a, t=1 gives b, t=0.5 is in the middle. Used for gradients."],["_stickers = {}","A cache. Once a picture is loaded, we keep it so we do not read the disk again."],["sticker(name)","Opens an animal PNG and converts it to RGBA (with transparency)."],["k = 4","We draw 4 times bigger, then shrink at the end. This makes edges smooth."],["make_face(...)","Builds the front: border, gradient, sparkles, shadow, and the animal on top."],["make_back(...)","Builds the pink-purple back with a paw print."]],
why:"The cards are made by code, so no extra card images are needed.",
ex:"lerp((0,0,0),(100,100,100),0.5) gives (50,50,50).",keys:["lerp blends colors.","Caching saves time.","Draw big, shrink small = smooth."]},

{t:"RoundBtn Class",about:"Our own rounded button, drawn on a Canvas.",
code:`class RoundBtn(tk.Canvas):

    def __init__(self, master, text, command,
                 w=340, h=66, color="#6366f1",
                 hover="#818cf8", fg="white", size=16):
        super().__init__(master, width=w, height=h,
                         bg=master["bg"], highlightthickness=0,
                         cursor="hand2")
        self.cmd = command
        self.color = color
        self.hover = hover
        ...
        self.shape = self.create_polygon(pts, smooth=True,
                                         fill=color, outline="")
        self.create_text(w // 2, h // 2, text=text, fill=fg,
                         font=("Segoe UI", size, "bold"))
        self.bind("<Enter>", lambda e: self.itemconfig(self.shape, fill=self.hover))
        self.bind("<Leave>", lambda e: self.itemconfig(self.shape, fill=self.color))
        self.bind("<ButtonRelease-1>", lambda e: self.cmd())`,
lines:[["class RoundBtn(tk.Canvas)","A new class that inherits from Canvas. It gets all Canvas powers."],["def __init__(self, ...)","The constructor. It runs when we create a button."],["super().__init__(...)","Starts the parent (Canvas) first."],["self.cmd = command","Saves the function to run on click."],["create_polygon(..., smooth=True)","Draws a rounded shape from corner points."],["create_text(...)","Writes the label in the middle."],["bind('<Enter>')","When the mouse enters, change to the hover color."],["bind('<ButtonRelease-1>')","When the left mouse button is released, call the command."]],
why:"Normal tkinter buttons cannot be rounded. A Canvas can draw anything.",
ex:"RoundBtn(root, 'Play', start) makes a Play button.",keys:["Inheritance reuses code.","self means 'this object'.","bind connects events to functions."]},

{t:"App Setup and Screens",about:"The main window, the menus, and the game board.",
code:`class App(tk.Tk):

    def __init__(self):
        super().__init__()
        self.title("Memory Match")
        self.configure(bg=BG)
        ...
        self.sound_enabled = True
        self.music_enabled = True
        self.measure()
        self.start_music()
        self.show_menu()

    def clear(self):
        self.session += 1
        if self.frame is not None:
            self.frame.destroy()
        self.frame = tk.Frame(self, bg=BG)
        self.frame.pack(fill="both", expand=True)

    def later(self, ms, fn):
        sid = self.session
        self.after(ms, lambda: fn() if sid == self.session else None)

    def show_menu(self): ...
    def show_levels(self, mode): ...
    def start_game(self, mode, level): ...`,
lines:[["class App(tk.Tk)","Our window. It is a tkinter main window with extra features."],["self.title / configure","Sets the title and dark background."],["measure()","Reads the window size so everything scales on any screen."],["clear()","Removes the old screen and builds a fresh empty one."],["self.session += 1","A screen counter. It helps cancel old timers."],["later(ms, fn)","Runs fn after some milliseconds, but only if we are still on the same screen."],["show_menu / show_levels","Build the main menu and the Easy/Hard menu."],["start_game(mode, level)","Makes the HUD, buttons, cards and board. Easy = 4 pairs, Hard = 8 pairs."]],
why:"One window shows many screens. clear() swaps them.",
ex:"Click Easy: start_game('single','easy') makes 8 cards.",keys:["One App class controls everything.","self.after sets a timer.","The session counter stops stale timers."]},

{t:"Gameplay and Matching",about:"What happens when you click cards.",
code:`def click(self, i):
    c = self.cards[i]
    if (self.finished or self.resolving
            or len(self.open) >= 2 or c["state"] != "down"):
        return
    if self.mode == "vs" and self.turn != "human":
        return
    self.pick(i)

def pick(self, i):
    c = self.cards[i]
    c["state"] = "up"
    self.open.append(i)
    self.sound("flip")
    if random.random() < self.recall:
        self.memory[i] = c["id"]
    self.flip(i, True, fin)

def evaluate(self):
    a, b = self.open
    self.moves += 1
    if self.cards[a]["id"] == self.cards[b]["id"]:
        self.sound("match")
        ...
    else:
        self.sound("wrong")
        ...`,
lines:[["click(self, i)","Runs on a card click. It ignores the click if the game is over, busy, two cards are already open, or the card is not face down."],["self.turn != 'human'","In vs mode, you cannot click during the computer's turn."],["pick(self, i)","Turns the card up, saves it in the open list, plays a sound."],["random.random() < self.recall","The computer 'remembers' a card only sometimes (55% Easy, 88% Hard)."],["flip(i, True, fin)","Animates the flip, then calls fin when finished."],["evaluate()","Compares the two open cards. Same id = match."],["match","Green border, score +1, next turn or finish."],["wrong","Flip both back after a short pause. In vs mode the turn changes."]],
why:"This is the heart of the game: rules for what a click is allowed to do.",
ex:"Open 'cat' and 'dog': no match, both flip back.",keys:["A guard clause returns early.","Card state: down, up, matched.","Matching compares ids."]},

{t:"Computer Player",about:"A simple AI that remembers some cards.",
code:`def cpu_first(self):
    known = {}
    for i, nm in self.memory.items():
        if self.cards[i]["state"] == "down":
            known.setdefault(nm, []).append(i)

    pair = [v for v in known.values() if len(v) >= 2]

    if pair:
        i = pair[0][0]
        self.cpu_target = pair[0][1]
    else:
        av = self.available()
        unknown = [k for k in av if k not in self.memory] or av
        i = random.choice(unknown)
        self.cpu_target = None

    self.pick(i)
    self.later(900, self.cpu_second)`,
lines:[["known = {}","Groups remembered cards by animal name."],["setdefault(nm, []).append(i)","Makes a list for the name if needed, then adds the position."],["pair = [...]","Finds animals the computer has seen twice."],["if pair:","If it knows a pair, pick the first card and plan the second one."],["else:","Otherwise pick a random card, preferring cards it has never seen."],["self.later(900, self.cpu_second)","Wait 0.9 seconds, then pick the second card."]],
why:"The computer should play fairly, not cheat. It only uses what it saw.",
ex:"It saw 'fox' at spot 2 and spot 7, so it picks both.",keys:["The AI uses a memory dictionary.","recall makes it imperfect.","Easy and Hard change recall."]},

{t:"Finish and Run",about:"The win screen and the start of the program.",
code:`def finish(self):
    self.finished = True
    box = tk.Frame(self.frame, bg=PANEL, ...)
    box.place(relx=0.5, rely=0.5, anchor="center")
    if self.mode == "single":
        stars = (3 if self.moves <= self.pairs * 1.5
                 else 2 if self.moves <= self.pairs * 2.2
                 else 1)
    ...

def on_close(self):
    pygame.mixer.music.stop()
    pygame.mixer.quit()
    self.destroy()

if __name__ == "__main__":
    app = App()
    app.protocol("WM_DELETE_WINDOW", app.on_close)
    app.mainloop()`,
lines:[["finish()","Marks the game over and shows a box in the center."],["stars = ...","Fewer moves = more stars (3, 2 or 1)."],["vs mode","Compares scores: You Win, Computer Wins, or Draw."],["on_close()","Stops sound and closes the window cleanly."],["if __name__ == '__main__':","True only when you run this file directly."],["app.protocol('WM_DELETE_WINDOW', ...)","Calls on_close when the user clicks the X."],["app.mainloop()","Keeps the window open and listening for clicks."]],
why:"Every program needs a start point and a clean ending.",
ex:"8 moves on Easy (4 pairs): 8 > 6 but <= 8.8, so 2 stars.",keys:["__main__ starts the game.","mainloop waits for events.","protocol handles the close button."]}
];

const FUNCS=[["lerp(a, b, t)","Parameters: two colors and a mix amount. Returns a new color tuple."],["sticker(name)","Parameter: animal name. Returns its RGBA image (cached)."],["make_face(name, w, h, pal)","Builds a card front. Returns a Pillow image."],["make_back(w, h)","Builds the card back. Returns a Pillow image."],["play_sound(name, enabled)","Plays a loaded sound. Returns nothing."],["App.photo(name, f)","Returns a card image scaled by factor f (used for the flip)."],["App.flip(i, face_up, done)","Shows a series of image widths to look like a flip, then calls done."],["App.evaluate()","Checks the two open cards for a match."],["App.cpu_first / cpu_second","Choose the computer's two cards."]];

const FLOW=[["Start","Python runs the file and checks the animals folder."],["Sound + Art","Sounds load. Card art functions are ready."],["App()","The window opens and measures the screen."],["show_menu","Player picks Single or vs Computer."],["show_levels","Player picks Easy or Hard."],["start_game","Cards are shuffled and placed on the board."],["click → pick → evaluate","Player flips two cards and the game checks them."],["cpu turn","In vs mode, cpu_first and cpu_second play."],["finish","All pairs found: show the result."]];

const EXEC=["Python imports the libraries and reads the animals folder.","It loads the sounds and defines the art functions and RoundBtn.","App() creates the window and shows the main menu.","The player chooses a mode and a level.","start_game builds the HUD, buttons, cards and board.","The player clicks cards. Each click goes through click → pick → flip → evaluate.","Matched cards stay open. Wrong cards flip back.","In vs mode the computer takes its turn after the player.","When all pairs are found, finish() shows the win box.","Exit or the X button calls on_close, and the program ends."];

const CONCEPTS=[["Variables and constants","Names that hold values, like BG."],["Lists and dictionaries","A list keeps items in order. A dictionary keeps name → value pairs."],["List comprehension","A short way to build a list in one line."],["Functions","Reusable blocks of code made with def."],["Classes and self","A class is a blueprint. self is the object itself."],["Inheritance","A class can reuse another class, like App(tk.Tk)."],["try / except","Catch errors so the program does not crash."],["Lambda","A tiny one-line function."],["Event binding","Run a function when the user clicks or hovers."],["Timers (after)","Run code later without freezing the window."]];

const QUIZ=[
{q:"What does ANIMALS = sorted(f[:-4] ...) do?",o:["Deletes PNG files","Makes a list of animal names","Plays a sound"],a:1,e:"It removes '.png' from each file name and sorts the names."},
{q:"True or False: lerp mixes two colors.",o:["True","False"],a:0,e:"lerp(a, b, t) blends a and b by the amount t."},
{q:"Why does make_face draw at size w * 4?",o:["To use more memory","To get smooth edges after shrinking","To change colors"],a:1,e:"Big drawing, then resize down, makes smoother edges."},
{q:"What does self mean in a class?",o:["The current object","A global variable","A file name"],a:0,e:"self points to the object that is running the method."},
{q:"True or False: the computer always remembers every card.",o:["True","False"],a:1,e:"It remembers with a chance called recall (0.55 Easy, 0.88 Hard)."},
{q:"Code challenge: what does 'dog.png'[:-4] give?",o:["'dog'","'.png'","'dog.'"],a:0,e:"[:-4] removes the last 4 characters."}
];

// ---------- HELPERS ----------
const $=s=>document.querySelector(s);
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const done=new Set();


const DEEP=[
["<b>Why put imports first?</b> Python reads the file from top to bottom. If you use <code>random</code> before importing it, you get an error. So imports always go at the top.","<b>What is <code>__file__</code>?</b> It is the path of the current .py file. <code>os.path.abspath</code> makes it a full path, and <code>dirname</code> cuts off the file name. The result is the folder, so the game works even if you run it from another place.","<b>How the ANIMALS line works, step by step:</b> (1) <code>os.listdir</code> gives all file names. (2) The <code>if</code> keeps only names that end with .png (<code>lower()</code> makes 'CAT.PNG' work too). (3) <code>f[:-4]</code> cuts '.png'. (4) <code>sorted</code> puts them in A-Z order. (5) The last <code>if ... else []</code> gives an empty list when the folder does not exist, so the program does not crash."],
["<b>Sound vs music:</b> <code>mixer.Sound</code> is for short effects (flip, click). They are loaded into memory once. <code>mixer.music</code> is for one long file (background.mp3) and it streams from disk.","<b>Why check <code>name in SOUNDS</code>?</b> If a .wav file is missing, that key was never added. Checking first means the game stays silent instead of crashing.","<b>The enabled flag:</b> The Sound ON/OFF button only changes <code>sound_enabled</code>. <code>play_sound</code> reads it each time, so one variable controls every effect."],
["<b>The big idea:</b> each card picture is built by layers, like stickers on paper: border, gradient, soft white circles, sparkles, a shadow, and finally the animal PNG.","<b>Gradient with lerp:</b> for every row <code>y</code> we compute <code>t = y / H</code> (0 at the top, 1 at the bottom) and draw one line with <code>lerp(top, bot, t)</code>. 600 lines with slowly changing colors look like a smooth gradient.","<b>Why a seeded random?</b> <code>random.Random(sum(map(ord, name)))</code> turns the animal name into a number. The same animal always gets the same circles, so the card looks the same every time.","<b>Masks:</b> a mask is a black-and-white picture. White = show, black = hide. The rounded-rectangle mask gives the card round corners.","<b>Scaling the animal:</b> <code>s = min(0.82*W/st.width, 0.76*H/st.height)</code> picks the smaller scale so the animal fits inside the card without stretching."],
["<b>Why not a normal Button?</b> tkinter buttons are rectangles and hard to style. A <code>Canvas</code> lets you draw any shape and text yourself.","<b>The points list <code>pts</code>:</b> these are the corner coordinates of a rectangle. With <code>smooth=True</code> tkinter curves the corners, and with <code>r = h // 2</code> the ends become half circles (a pill shape).","<b>Lambda in bind:</b> <code>lambda e: ...</code> is a tiny function. tkinter passes an event object <code>e</code> to it, even if we do not use it.","<b>Why <code>self.shape</code>?</b> create_polygon returns an id. We save it so Enter and Leave can change the fill color of that exact shape."],
["<b>Inheritance:</b> <code>App(tk.Tk)</code> means App is a Tk window plus our own methods. <code>super().__init__()</code> creates the real window first.","<b>Responsive size:</b> <code>measure()</code> computes <code>self.u</code>, a scale number. <code>px(n)</code> multiplies sizes by it, so buttons, fonts and cards grow or shrink with the window.","<b>One window, many screens:</b> every screen draws inside <code>self.frame</code>. <code>clear()</code> destroys the old frame and makes a new one. The <code>session</code> number goes up each time, and <code>later()</code> ignores timers made for an old session.","<b>Dealing the cards:</b> <code>random.sample(ANIMALS, pairs)</code> picks different animals. <code>names * 2</code> doubles the list so each animal has a twin, and <code>random.shuffle</code> mixes them. The grid position uses <code>i % cols</code> (column) and <code>i // cols</code> (row).","<b>Each card is a dictionary</b> with its animal id, canvas item, x, y and state (down, up or matched)."],
["<b>Card states:</b> <code>down</code> (hidden), <code>up</code> (showing), <code>matched</code> (done). Most bugs in memory games come from forgetting one of these, so click() checks the state first.","<b>The flip animation:</b> the card image gets narrower (0.8, 0.55, 0.3, 0.1 of its width), switches from back to front, then gets wider again. Each step waits 16 ms. This looks like a 3D turn.","<b>Why <code>flipping</code> and <code>resolving</code>?</b> The animation takes time. <code>flipping</code> counts how many flips are still running. Only when both are finished does <code>try_eval</code> compare the cards. <code>resolving</code> blocks new clicks while the result is shown.","<b>Why callbacks (<code>done</code>, <code>fin</code>)?</b> tkinter must not freeze, so we cannot wait. Instead we say: 'when you finish, call this function'.","<b>Turns in vs mode:</b> a match keeps your turn; a miss switches the turn."],
["<b>Memory model:</b> <code>self.memory</code> is a dictionary like <code>{3: 'cat', 7: 'fox'}</code> (position to animal). It is filled in <code>pick()</code> only when <code>random.random() &lt; recall</code>, so the computer can forget.","<b>Strategy of cpu_first:</b> (1) If it knows two positions of the same animal, play one now and plan the other. (2) If not, choose a random card it has never seen, because a new card gives new information. (3) If all cards are known, choose any.","<b>Strategy of cpu_second:</b> if the planned target exists, use it. Else, if the first card matches something remembered, use that. Else pick a random unseen card.","<b>This is a simple AI</b> (rule-based with limited memory). Easy uses recall 0.55 and Hard uses 0.88, so Hard is harder to beat."],
["<b>The star rule:</b> single-player gets 3 stars if moves ≤ pairs × 1.5, 2 stars if ≤ pairs × 2.2, otherwise 1. With 4 pairs: 3 stars ≤ 6 moves, 2 stars ≤ 8.8 moves.","<b>place(relx=0.5, rely=0.5, anchor='center')</b> puts the result box in the exact middle of the window, whatever its size.","<b>Why <code>if __name__ == '__main__'</code>?</b> When you run the file directly, Python sets <code>__name__</code> to '__main__'. If another file imports this one, the game will not start by accident.","<b>mainloop()</b> is an endless loop that waits for events (clicks, timers, key presses) and calls your functions. Nothing after it runs until the window closes."],
["Same as the last section: this part closes the game safely."]
].slice(0,7);
const deepHtml=i=>DEEP[i]?`<details class="deep"><summary>Deeper Explanation (read this if you want more detail)</summary>${DEEP[i].map(p=>`<p>${p}</p>`).join("")}</details>`:"";

// ---------- BUILD SECTIONS ----------
const holder=$("#sections"), nav=$("#nav");
SECTIONS.forEach((s,i)=>{
  nav.insertAdjacentHTML("beforeend",`<a href="#s${i}" data-i="${i}">${i+1}. ${s.t}</a>`);
  holder.insertAdjacentHTML("beforeend",`<article class="sec" id="s${i}" data-text="${esc((s.t+s.code+s.lines.join(" ")).toLowerCase()).replace(/"/g,"")}">
  <div class="sec-head"><span class="num">${i+1}</span><h3>${s.t}</h3><button class="done-btn" data-i="${i}">Mark as done</button></div>
  <h3>What is this part about?</h3><p>${s.about}</p>
  <h3>Original Python Code</h3><div class="pre"><button class="copy">Copy</button><pre>${esc(s.code)}</pre></div>
  <details><summary>Line-by-Line Explanation</summary>${s.lines.map(l=>`<div class="line"><code>${esc(l[0])}</code><span>${esc(l[1])}</span></div>`).join("")}</details>
  ${deepHtml(i)}
  <details><summary>Why Do We Need This?</summary><p>${s.why}</p></details>
  <details><summary>Simple Example</summary><p>${esc(s.ex)}</p></details>
  <details open><summary>Key Takeaways</summary><ul>${s.keys.map(k=>`<li>${k}</li>`).join("")}</ul></details>
  <div class="nav2"><button data-go="${i-1}" ${i?"":"disabled"}>Previous</button><button data-go="${i+1}" ${i<SECTIONS.length-1?"":"disabled"}>Next</button></div></article>`);
});
$("#funcs").innerHTML=FUNCS.map(f=>`<details><summary>${esc(f[0])}</summary><p>${f[1]}</p></details>`).join("");
$("#classBox").innerHTML=`<div class="grid"><div><h3>Class</h3><p>A blueprint. RoundBtn and App are classes in this project.</p></div><div><h3>Object</h3><p>A real thing made from a class. app = App() makes one.</p></div><div><h3>Constructor</h3><p>__init__ runs when the object is created.</p></div><div><h3>Attributes</h3><p>Variables inside an object, like self.moves or self.scores.</p></div><div><h3>Methods</h3><p>Functions inside a class, like pick() or finish().</p></div><div><h3>self</h3><p>The object itself. It lets methods reach its data.</p></div></div>`;
$("#flowchart").innerHTML=FLOW.map((f,i)=>(i?'<span class="arrow">→</span>':'')+`<button class="fnode" data-f="${i}">${f[0]}</button>`).join("");
$("#flowchart").onclick=e=>{const b=e.target.closest(".fnode");if(!b)return;document.querySelectorAll(".fnode").forEach(n=>n.classList.remove("on"));b.classList.add("on");$("#flowInfo").textContent=FLOW[b.dataset.f][1]};
$("#execList").innerHTML=EXEC.map(x=>`<li>${x}</li>`).join("");
$("#conceptGrid").innerHTML=CONCEPTS.map(c=>`<div><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join("");

// ---------- QUIZ ----------
let right=0,answered=0;
$("#quizBox").innerHTML=QUIZ.map((q,i)=>`<div class="qq" data-q="${i}"><h3>${i+1}. ${q.q}</h3>${q.o.map((o,j)=>`<button class="opt" data-j="${j}">${o}</button>`).join("")}<p class="info" hidden>${q.e}</p></div>`).join("");
$("#quizBox").onclick=e=>{const b=e.target.closest(".opt");if(!b)return;const box=b.closest(".qq");if(box.dataset.done)return;box.dataset.done=1;const q=QUIZ[box.dataset.q],j=+b.dataset.j;
  box.querySelectorAll(".opt")[q.a].classList.add("ok");if(j!==q.a)b.classList.add("bad");else right++;
  box.querySelector(".info").hidden=false;answered++;$("#score").textContent=`Score: ${right} / ${QUIZ.length}`};

// ---------- INTERACTIONS ----------
holder.onclick=e=>{
  const c=e.target.closest(".copy");if(c){navigator.clipboard.writeText(c.nextElementSibling.textContent);c.textContent="Copied!";setTimeout(()=>c.textContent="Copy",1200);return}
  const d=e.target.closest(".done-btn");if(d){const i=+d.dataset.i;done.has(i)?done.delete(i):done.add(i);d.classList.toggle("on");d.textContent=done.has(i)?"Done ✓":"Mark as done";nav.children[i].classList.toggle("done",done.has(i));$("#doneCount").textContent=`${done.size} of ${SECTIONS.length} sections completed`;return}
  const g=e.target.closest("[data-go]");if(g&&!g.disabled)$("#s"+g.dataset.go).scrollIntoView();
};
$("#doneCount").textContent=`0 of ${SECTIONS.length} sections completed`;

$("#search").oninput=e=>{const v=e.target.value.trim().toLowerCase();
  document.querySelectorAll(".sec").forEach((s,i)=>nav.children[i].classList.toggle("hide",v&&!s.dataset.text.includes(v)));
  if(v){const hit=[...document.querySelectorAll(".sec")].find(s=>s.dataset.text.includes(v));if(hit)hit.scrollIntoView()}};

$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");
nav.onclick=()=>$("#sidebar").classList.remove("open");
$("#topBtn").onclick=()=>scrollTo({top:0});

addEventListener("scroll",()=>{
  const h=document.documentElement;
  $("#progress").style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+"%";
  $("#topBtn").style.display=h.scrollTop>500?"block":"none";
  let cur=0;document.querySelectorAll(".sec").forEach((s,i)=>{if(s.getBoundingClientRect().top<150)cur=i});
  [...nav.children].forEach((a,i)=>a.classList.toggle("active",i===cur));
});
