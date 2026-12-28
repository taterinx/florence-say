// FLORENCE SAY; an incremental game by Biggus (Taterinx)

// -------------------------
// STARTING GAME RESOURCES
// -------------------------

let cumulativeGoodwillGenerated = 0;
let cumulativeHarvestGenerated = 0;

let gameStartTime = Date.now();
let finalGameStatistics = null;

const resources = {
    goodwill: 0,
    gold: 5,
    harvest: 12,
    plague: 100
}; 

const plagueProgression = {   // THE PHASE ONE PLAGUE SYSTEM:
    baseCost: 100,            // How much Goodwill is required for the first 1% reduction.
    costMultiplier: 1.05,     // How much more expensive each subquent % point becomes.
    reductionProgress: 0      // Tracks fractional progress towards the next % point of plague reduction.
}

const playerActivity = {
    prayers: 0,
    goodwillPerPrayer: 1,
    goodwillPerSecond: 0
};

const resourceDistribution = {
    goodwillAllocation: 50,
    goodwillPerHarvest: 2,
    goldPerHarvest: 3
};

const farming = {
    population: 20,
    foodConsumptionPerPerson: 0.05,
    foodConsumption: 20 * 0.05,      // At some point, population * foodConsumptionPerPerson
    farmRate: 1
};

const devotionalTraining = {
    upgradeCost: 10,
    upgradeAmount: 1,
    costMultiplier: 1.5
};

const communalPrayer = {
    cost: 10,
    amount: 0.2,
    costMultiplier: 2,
    amountMultiplier: 2
};

const communalLabour = {
    cost: 10,
    amount: 0.5,
    costMultiplier: 2
};



// ONE-TIME FARM UPGRADES
const divineAccounts = {
    cost: 100,
    purchased: false
};

const greaterDevotion = {
    cost: 1000,
    multiplier: 2,
    purchased: false
};

const peoplesOffering = {
    cost: 2500,
    reward: 1000,
    purchased: false
};

const agriculturalLedger = {
    cost: 10,
    purchased: false
};

const improvedCultivation = {
    cost: 200,
    amount: 10,
    purchased: false
};

const marketExpansion = {
    cost: 500,
    reward: 2000,
    purchased: false
};



const apothecary = {
    established: false,
    establishmentCost: 30
};

const medicalUpgrades = {
    cost: 25,
    amount: 0.0005,
    costMultiplier: 1.5,
    plagueRate: 0.001,
    purchases: 0
};

let medicalPlagueReduced = 0;

// Improvements (Universal Upgrades)
const organisedEffort = {
    goodwillCost: 250,
    goldCost: 100,
    harvestCost: 50,
    goodwillMultiplier: 1.5,
    unlocked: false,
    purchased: false
};

const improvedInfrastructure = {
    goodwillCost: 150,
    goldCost: 75,
    harvestCost: 40,
    harvestMultiplier: 1.5,
    unlockedRequirement: 75,
    purchased: false
};

const prosperousSettlement = {
    goodwillCost: 200,
    goldCost: 100,
    harvestCost: 60,
    goldMultiplier: 1.5,
    unlocked: false,
    purchased: false
};

const woodlandClearing = {
    goodwillCost: 100000,
    goldCost: 750,
    harvestCost: 1000,
    unlocked: false,
    purchased: false
};

// Story Milestones
const storyMilestones = {
    bishopArrived: false,
    bishopPrayerMilestone: 25,      // A part of me wants to scrap/adjust this as this is
    apothecaryArrived: false,       // quite old and doesn't fit with newer content as smoothly.
    apothecaryPlagueMilestone: 75,
    carrieBefore50Checked: false,
    wifeBefore30Checked: false,
    carrieBefore25Checked: false,
    washerwomanBefore15Checked: false,
    carrieBefore10Checked: false,
    carrieConclusionChecked: false
};

let phaseTwoStarted = false;
let phaseTwoUpgradePurchases = 0;
let carrieDisappeared = false;
let clinicProductionMultiplier = 1;
let clinicVisitedAfterDisappearance = false;
let clinicRecycled = false;

// Testing Override
const testing = {
    debugLogs: true,  // Change debuglogs to UP-style logs, outside
    startAt: null     // of debug context.
};

// -------------------------
// PLAYER NOTIFICATIONS
// -------------------------

const notifications = [];

let notificationTimeouts = [];

function addNotification(message) {
    const timestamp = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    notifications.unshift({
        message: message,
        timestamp: timestamp
    });

    const latestNotification = document.getElementById("latestNotification");

    notificationTimeouts.forEach(clearTimeout);
    notificationTimeouts = [];

    latestNotification.replaceChildren();

    const characters = Array.from(message).map(character => {
        const span = document.createElement("span");
        span.classList.add("notification-character");
        span.textContent = character === " " ? "\u00A0" : character;
        span.style.opacity = "0";
        span.style.color = "var(--two)";
        latestNotification.appendChild(span);
        return span;
    });

    renderNotificationHistory();

    const delay = 35;
    const count = characters.length;

    // Typewriter arrival
    characters.forEach((character, index) => {
        notificationTimeouts.push(setTimeout(() => {
            character.style.opacity = "1";
        }, index * delay));
    });

    const animationTime = count * delay;

    // Hold, then erase from right to left
    notificationTimeouts.push(setTimeout(() => {
        for (let i = count - 1; i >= 0; i--) {
            notificationTimeouts.push(setTimeout(() => {
                characters[i].style.opacity = "0";
            }, (count - 1 - i) * delay));
        }

        notificationTimeouts.push(setTimeout(() => {
            latestNotification.replaceChildren();
        }, animationTime));

    }, animationTime + 5000));
}

function renderNotificationHistory() {
    const historyList = document.getElementById("notificationHistoryList");

    historyList.textContent = "";

    if (notifications.length === 0) {
        historyList.textContent = "No notifications yet.";
        return;
    }

    notifications.forEach(notification => {
        const entry = document.createElement("div");
        entry.classList.add("notification-entry");

        const time = document.createElement("span");
        time.classList.add("notification-time");
        time.textContent = notification.timestamp;

        const message = document.createElement("span");
        message.textContent = notification.message;

        entry.append(time, message);
        historyList.appendChild(entry);
    });
}

// -------------------------
// CORRESPONDENCES
// -------------------------

const interfaceState = {
    openCorrespondenceId: null
};

const correspondences = [
    {
        id: "butcher_intro",
        sender: "Butcher",
        subject: "Whispering Grass",
        unlocked: false,
        read: false,
        body: "Well, then. This world now ours should be a blessing to savour yet we've been dealt a morbid crisis. Heh, and now Davies has taken his little'uns, toddled off to safer pastures. Healthier. We best let them get a move on. Their game waits, naive. And what happens to my trade now is a fate no longer beknownst to them."
    },
    {
        id: "wife_intro",
        sender: "Your Wife",
        subject: "I'm Still Waiting",
        unlocked: false,
        read: false,
        body: "The children ask each day when you will come and bring them back home, Diana has taken to the windows. I tell her you are too busy being a hero, and such. In my quieter moments, however, I must admit that I am delirious.\n\nLet me tell you something, my love, while I confessed to my terrible yearning, I saw a shift. The cross leans and I see grave visions. Arms, body, legs, flesh, skin... Sickly honey glaze."
    },
    {
        id: "washerwoman_intro",
        sender: "Washerwoman",
        subject: "Mouldy Old Dough",
        unlocked: false,
        read: false,
        body: "You should hear how the town cries, and my chin wags so you know not all the animals are dead yet! Well. Sundays have become just as terrible as Mondays with the church so quiet. Some reckon faith has lost its weight. A curious thing. Some speak of a kind, very quiet, stranger who has been going around. From village unto village still, spreading a new form of comfort, if you open up to it. I'm not so sure if I believe all that, nor would I take risks. Then again, the town is out of patience for the Lord. Hmph. I cannot let myself be tempted away, nor can you.",
    },
    {
        id: "wickenstead_intro",
        sender: "The Wickenstead Council",
        subject: "Circular No. 14",
        unlocked: false,
        read: false,
        body: "Distributed to the Mayors and Magistrates of Wickenstead; To the Mayor of Massbridge\n\nIt is now some months since the Crown of Fairthorpe relinquished its authority over our island. We have since established our own Council and restored our rightful sovereignty. Yet independence has arrived under most unfortunate circumstances.\n\nSpeculation serves little purpose and it is of no use to anyone to speculate whether Fairthorpe withdrew to protect its own markets, or knowingly abandoned our own people to their affliction. For now, we turn to the living.\n\nEach settlement is expected to make every reasonable effort towards the restoration of our self-sustaining populace. Massbridge has the fortune of being historically situated away from conflict as well as the necessary land to prove prosperous without further aid.\n\nRemember the sacrifices, remember the child of Say.\n\nThe Council has every confidence that Massbridge will fulfil its obligations to the new state. We ask that you remain steadfast, Mayor.\n\nBy order of the Wickenstead Council.",
    },
    {
        id: "bishop_intro",
        sender: "The Bishop",
        subject: "Bridge Over Troubled Water",
        body: "I have watched our weary town grow quiet beneath its terrible burden for months. Yet faith may give the fearful rest. Friend, grant me your ear.\n\nListen. I ask no soul to kneel here in haste. But I see you pray to an empty altar and must now share a hope of mine. To you, friend, I present Florence. Her amber glow is as I expected, she has preserved well. A journey likely treacherous, but I trust it won't be for nought.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "bishop_organised_effort",
        sender: "The Bishop",
        subject: "True Love and Apple Pie",
        body: "I have seen a kinder spirit rise among the people of this town once again. I am truly grateful to you. May it endure now.\n\nYes, friend! I know you are still very doubtful. See, it will not be much longer until you can bring your family back home. I will be watching your progress. Indeed, this has been the most exquisitive start of something new. I hope you now understand the grace that Florence has granted us.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "carrie_intro",
        sender: "Carrie, the Apothecary",
        subject: "Eye Level",
        body: "Dear Mayor. Well. News of Florence's arrival in Massbridge has reached me, quite as I knew it would. Though I wonder whether anyone has thought to ask how she travelled here. I hear the Bishop sounds pleased enough. Such is his nature.\n\nWord of the Bishop's new devotion has travelled quite quickly indeed through the town. So Florence has come to our town, then. I wish her good health.\n\nAh. Still, grim relics cannot reveal why the town fell into sickness. Nor can the old divines explain why we now rely on crop. Each day, I visit the woods, pile bodies large and small, and count all the bleeding sores. I can show you all, if you wish. Come by when you can. Come alone. Please. I should like to speak with you where the Bishop cannot quite overhear us. And do try sleep; you're no cattle but I'd hate to see you of no mind before dawn.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "butcher_market_intro",
        sender: "Butcher",
        subject: "I Hear You Knocking",
        body: "Good work. You and the Bishop have cast neighbours to labour, and now harvest needs a wiser hand. Yeah, the fields fill the barns, I've seen your crates, but most of it will rot if not handled. Wasted hands. You boys need some help, market ties. I know the market. Don't rest all your laurels on a twat in a hood, reach out sometime, alright?",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "butcher_market_orders",
        sender: "Butcher",
        subject: "Double Barrel",
        body: "Oi, oi. There's a buyer downriver who'll take our surplus if we can keep the wagons coming. I sniffed desperation in their letter, tear stained, oil and scum, they're further in shit. Count us well. In your stead, I can keep account. What leaves, what we're owed. I can't promise the trade is a good'un, but should we really complain?",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "carrie_before_50",
        sender: "Carrie, the Apothecary",
        subject: "All Kinds of Everything",
        body: "Hello, dear. Hm. The extra funds, consolidation for lack of attendance, I suspect? I'm still faced with the ordinary: Coughs, cuts, bile, blood.\n\nBut the sickness of animals has yet to befall us, which accounts for something. In fact, I have more to report. Peculiar things.\n\nStrange. I am often marked a proxy of Florence, much like The Bishop. As such I am also brought offerings in exchange for Goodwill. Curious they bring them here, with little distinction between science and blessing. I cannot say that it is wrong. However, I fear. Taken far. Deep. I wonder what will happen if we make an enterprise out of a corpse… I would like to see you again soon, you forget that someone ought to look after you too, my dearest.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "bishop_before_50",
        sender: "The Bishop",
        subject: "Sad Sweet Dreamer",
        body: "That doctor is a terribly anxious young lady overstepping her duties. Ah, of course, I cannot blame her. But she ought to calm.\n\nIndeed. Yes, our animals may all depart. Nevertheless, we must remind ourselves that we have not all been abandoned. We actually have communion. I pray she lets go of this search. It is a much wasted effort when our town proves itself strong. May the harvest remain bountiful, may Florence lend us her bread.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "butcher_old_habits",
        sender: "Butcher",
        subject: "You Wear It Well",
        body: "Well done. You've kept my buyer content or, rather, comforted and I reckon we've got them longterm. The coin's good, I'll grant you that, but I admit this new profession of mine is dull. There's no weight, no flesh, and no sweat. Hands know their habits. But enough of that talk, I am what I am, no harm in what I do now.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "wife_before_30",
        sender: "Your Wife",
        subject: "When Will I See You Again",
        body: "It is an ever so frightful thing to watch all the rot settle, I just do not understand your strength. The children sleep a bit easier but they hope you are well. This town, believe it or not, has allocated their prayers to a new deity. Florence, as I have heard, has reached Massbridge as well, now in your company.\n\nFor whatever haunts us, she seems to provide states of comfort that I cannot look away from. Yes, I should remain cautious, really. I miss you at supper. When can I come home?",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "carrie_before_25",
        sender: "Carrie, the Apothecary",
        subject: "Spirit in the Sky",
        body: "Me again. Well. There has not been much news since our last chat, indeed these strange queries persist. I am expected to speak of her. \"Is she salvation?\"\n\nI tell them what I know, that we are still at little risk of infection ourselves. And that you have kept us all well fed. But my effect wanes.\n\nStill. Like they have faith in their new Christ of sorts, I have faith in my work. I must, because The Bishop insists that I cease my research. Always courteous, but he believes my talents are wasted. My place is not where he says, however; not the mortuary, the alter. I am tired of the thin veil. Past the smile. Scorn. But perhaps I am clueless to the importance of moving with the tide. Do come by when you can, when appropriate, I admit your taste brings refuge to my weary spirit.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "butcher_market_conclusion",
        sender: "Butcher",
        subject: "Everything I Own",
        body: "Look now. The Council calls us prosperous, I just say you've got a business partner with sense. And your Florence faithfuls continue to eagerly help your cause, I respect it. Good for us. Now trade is mine alone to mind. I've thought for a while. If you want to take this further, I've said my goodbyes, axe those final trees.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "washerwoman_before_15",
        sender: "Washerwoman",
        subject: "Tiger Feet",
        body: "Oh Gosh, I saw a rather strange man standing by the chapel's Northern gate early this morning. Cloaked. He did not speak to anyone, nor ask for shelter, nor a meal, nor a pint! I said hello and he nodded. Not a single word! He stood there all morning, through the cold dew, until the chapel's noon bell ceased. I thought at first he might be waiting for somebody but there were no rendezvous to be had! Perhaps he was a scout, a Wickenstead official, a creep. Maybe he is just an old, creepy man, with no mind for sense. Hmmm. He's probably left by the time this letter reaches you.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "carrie_before_10",
        sender: "Carrie, the Apothecary",
        subject: "Baby Jump",
        body: "Just one thing. Rest. It used to do me good and yet the quietness of the clinic irks me. And such quiet beyond the town walls. Quiet everywhere.\n\nEverywhere except for the growing wheatfields and the old church building, born anew. While I sit and pity myself. I hear dancing.\n\nDance. We are here without our cattle, our pheasants, our foxes, our pups. Plagued by nothing but the suffocating drone of cicadas. So, because of course, in place of any collective mourning, there is simply dance. Like that makes any sense at all. No, all sense is gone. To dust. Gone. You have been monitoring plague severity, notice a paradox? Is the plague only losing because we have cast its vessels to the flames and, if so, what will come next?",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "carrie_conclusion_revelation",
        sender: "Carrie, the Apothecary",
        subject: "Knock Three Times",
        body: "About time. Here. I am rather embarrassed that it took me so long to realise these facts. I grasp too tightly to principle... The plague has its own.\n\nI know not how she does it, yes, I recognise that it is cruel to point a finger. Especially knowing little. I am so aware.\n\nYes. No sense to assume the girl brought the plague here, arriving after. No sense for static flesh to spread beyond its golden chamber. No sense for the mania you facilitated to also be her project. Self-sustained logic beyond us. It circles around. To pure sense. See. Now, there are matters here I do not wish to put in writing no more. The town will be relieved that the sickness has passed but that is not the end and I need you to hold me.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "carrie_conclusion_uncertain",
        sender: "Carrie, the Apothecary",
        subject: "I Don't Want to Talk About It",
        body: "All over. Huh. There are no more pets to weep for, no more herds to ward, no meat in my teeth. You blink and you just miss all of it. Am I to be pleased?\n\nThis cruel plague has, on a technicality, simmered out into nothing. And so too has my confidence. There is nothing left.\n\nSo. I cannot tell you what caused the sickness, clinic bare as it is. Does it matter anymore, The Bishop calling it her whim? Perhaps he is right and all there is to this is Libra; we paid for our vices. Florence simply showed forgiveness. And we owed her thanks. That is all. All. The clinic will remain open and, if time permits, I will poke around. I wonder whether you will come see me now that there is nothing tangible left for me or for us.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "bishop_phase_final",
        sender: "The Bishop",
        subject: "Reason to Believe",
        body: "It brings me great joy to see the plague has ceased, banished to the underworld once more. Overwhelmed by Florence's grace! Now begin again.\n\nBehold! There is still one more task before us. The final stretch of woodland still waits, and there is room to build beyond its shade. Help us and we shall expand far. This is hardly the end, my friend, I have so much to see to. I should hope you are equally as excited for what comes next.",
        type: "story",
        unlocked: false,
        read: false
    },
    {
        id: "bishop_phase_two_opening",
        sender: "The Bishop",
        subject: "The Wonder of You",
        body: "Take a good look, this vast expanse excites me down to my underlying flesh bits. Our prayers have at last borne good fruit. New days begin now.\n\nNow, friend. You have made room for what may yet come. And what may yet come indeed comes down to you, not as just a mayor of this town. A missionary, hark, leader! So kiss my cheek and go, dearest friend, spread her light past this town. For what she gives to us today may be shared by all who need it.",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "butcher_phase_two_opening",
        sender: "Butcher",
        subject: "The Carnival is Over",
        body: "Well damn. As expected, the new fields have brought a great deal of work with no shortage of demand. Ain't been easy, grain all well, but people still ask for old indulgences. For Butcher. It is a funny thing, ain't it. Just indulgences. Ah, business is business, I have to take pride in what I do now.",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "bishop_phase_two_expansion",
        sender: "The Bishop",
        subject: "A Whiter Shade of Pale",
        body: "I propose, do you remember Butcher's client from down south, the poor, sweaty soul? Their settlement still cries for help. I believe it time.\n\nPrepare. Those past our borders face old burdens. Some choose to stay exactly where they are through pride, and some are more receptive. I believe we have their answer. I simply do not wish to see all our neighbours left behind. Who are we to hoard our fortune if it is our duty to share?",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "carrie_phase_two_discovery",
        sender: "Carrie, the Apothecary",
        subject: "Knowing Me, Knowing You",
        body: "I was done. Was. The clinic has been deathly quiet, my research notes hold dust in slumber. Then something disturbing came to me. And I could not rest.\n\nI admit that I am still shaking, mind a mess, it kills writing this, my heart sinks. Down into my empty stomach. I cannot eat more.\n\nOh. Bone among the tissue, familiar bone, familiar time. Have you finally brought back our diet? In spite of all my uselessness, have you finally found the cure and brought us home? No, no you have not, won't ever. You wouldn't dare now. You are gone. So... Please do not intervene, I must go investigate what is on my plate. You are my love no longer and that is fine, I now hand you back to your body.",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "butcher_phase_two_problems",
        sender: "Butcher",
        subject: "Needles and Pins",
        body: "Hah-ah. Thought I'd be reclining comfy once the new market was running properly but, ah. \"When will we have our meat, Butcher, you are a Butcher, Butcher!\" I just shrug. \"You'll bring the heads back then?\" They clam up once more. Humour in the air presents me with an answer.",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "bishop_phase_two_inquiry",
        sender: "The Bishop",
        subject: "Where Do You Go To?",
        body: "Oh dear, I must come to you with a very personal inquiry, my dear friend. A swelling insecurity. Clarify for me.\n\nI kneel. But no whispers in the dark reach me. I fear she has grown quiet, discontent with me as an individual. Would you any methods at all? Is this maybe just a cruel test of my devotion, ethereal justice? Have I gotten too confident, put too much pressure on my girl?",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "wife_phase_two_meat",
        sender: "Your Wife",
        subject: "Glad All Over",
        body: "For a while, I admit that I was worried about how the children would receive all of these changes. Luckily for us, my love, food has become one less worry. You should have seen their faces when I told them what was inside the package you sent us. It has been so terribly long since we have had a full, proper roast dinner.\n\nLove, you ought to be very, very pleased with yourself with how you handled the Massbridge crisis. We have already packed our carriage. Not much longer left now. We are coming home.",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "washerwoman_phase_two_delight",
        sender: "Washerwoman",
        subject: "You Really Got Me",
        body: "Oh dear, you wouldn't recognise the square these days, hardly a quiet time. Light. I had my reservations but, look, Florence is absolutely delightful. I leave my duties most times now. It is wonderful. It is such a wonderful thing to be alone no longer, communion within my skin. I owe you infinite gratitude, this is because of you. Thank you, dear, for prosperity, for fresh meat again. Thanks. We only got as far as we did believing in you.",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "butcher_phase_two_solution",
        sender: "Butcher",
        subject: "Angel Fingers",
        body: "Settle. Good news is that the new arrangements you signed off on seem to be working for the town. No one has much cause to complain about tactics, everyone's a winner-winner. And I'm back. My self has returned to grant needs. And it feels so warm. I still don't get this whole Florence thing but, hey, I'm right where I ought to be.",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "bishop_phase_two_lol",
        sender: "The Bishop",
        subject: "I Love You Love Me Love",
        body: "Love grows where my Florence goes, love grows where my Florence goes, love grows where my Florence... Love grows where my Florence goes, love... Love grows where my Flor...\n\nLove grows... Love grows where my Florence goes, love grows... Love grows where my Florence goes, love grows where my Florence goes, love grows where my Flor... Love grows where my Florence goes, love... Love grows where my Florence goes, love grows where my Florence goes, love... Love grows where my Florence goes, love grows where my Florence goes, love goes.",
        type: "letter",
        unlocked: false,
        read: false
    },
    {
        id: "council_phase_two_congratulations",
        sender: "The Wickenstead Council",
        subject: "Circular No. 15",
        body: "Distributed to the Mayors and Magistrates of Wickenstead; To the Mayor of Massbridge\n\nOn behalf of the Council, I am pleased to extend our congratulations on the considerable progress made within your town. Reports of your agricultural output have been most encouraging, and the establishment of Massbridge as a new agricultural hub is a welcome development for the wider country.\n\nYour administration has demonstrated commendable resourcefulness in the face of considerable adversity. We are confident that the prosperity you have cultivated will provide a strong foundation for future growth and trade.\n\nWe look forward to seeing what further achievements the coming years may bring.\n\nBy order of the Wickenstead Council.",
        type: "letter",
        unlocked: false,
        read: false
    }
];

// -------------------------
// DOM REFERENCES
// -------------------------

// Debugging Panel
const debugToggle = document.getElementById("debugToggle");
const debugPanel = document.getElementById("debugPanel");

const debugGoodwill = document.getElementById("debugGoodwill");
const debugGold = document.getElementById("debugGold");
const debugHarvest = document.getElementById("debugHarvest");
const debugPlague = document.getElementById("debugPlague");

const debugFarmRate = document.getElementById("debugFarmRate");
const debugFoodConsumption = document.getElementById("debugFoodConsumption");
const debugGoodwillRate = document.getElementById("debugGoodwillRate");
const debugPrayerPower = document.getElementById("debugPrayerPower");
const debugGoodwillAllocation = document.getElementById("debugGoodwillAllocation");

const debugPlagueLevel = document.getElementById("debugPlagueLevel");
const debugPlagueProgress = document.getElementById("debugPlagueProgress");
const debugPlagueCost = document.getElementById("debugPlagueCost");
const debugPlagueMultiplier = document.getElementById("debugPlagueMultiplier");

const debugPrayerUpgrade = document.getElementById("debugPrayerUpgrade");
const debugCommunalPrayer = document.getElementById("debugCommunalPrayer");
const debugCommunalLabour = document.getElementById("debugCommunalLabour");
const debugCultivation = document.getElementById("debugCultivation");
const debugBishop = document.getElementById("debugBishop");

const debugEventList = document.getElementById("debugEventList");

// Main Resources
const goodwillDisplay = document.getElementById("goodwill");
const goldDisplay = document.getElementById("gold");
const harvestDisplay = document.getElementById("harvest");

const plagueDisplay = document.getElementById("plague");
const plagueFill = document.getElementById("plagueFill");
const plagueProgressionDisplay = document.getElementById("plagueProgressionDisplay");
const plagueBar = document.getElementById("plagueBar");

const goodwillProgressionDisplay = document.getElementById("goodwillProgressionDisplay");
const cumulativeGoodwill = document.getElementById("cumulativeGoodwill");

// Prayer
const prayerCountDisplay = document.getElementById("prayerCount");
const prayerPowerDisplay = document.getElementById("prayerPower");
const prayButton = document.getElementById("prayButton");
const prayerUpgradeCostDisplay = document.getElementById("prayerUpgradeCostDisplay");

// Farming & Population
const farmRateDisplay = document.getElementById("farmRate");
const farmUpgradeButton = document.getElementById("farmUpgradeButton");
const harvestSectionDisplay = document.getElementById("harvestDisplay");

const agriculturalLedgerButton = document.getElementById("agriculturalLedgerButton");
const marketExpansionButton = document.getElementById("marketExpansionButton");

const populationDisplay = document.getElementById("population");
const foodConsumptionDisplay = document.getElementById("foodConsumption");
const foodStatusDisplay = document.getElementById("foodStatus");

// Distribution
const goodwillAllocationSlider = document.getElementById("goodwillAllocation");
const goodwillAllocationDisplay = document.getElementById("goodwillAllocationDisplay");

const surplusDisplay = document.getElementById("surplusDisplay");
const offeringAmountDisplay = document.getElementById("offeringAmount");
const tradeAmountDisplay = document.getElementById("tradeAmount");

const offeringGoodwillDisplay = document.getElementById("offeringGoodwill");
const tradeGoldDisplay = document.getElementById("tradeGold");

// Upgrades
const prayerUpgradeButton = document.getElementById("prayerUpgradeButton");
const divineAccountsButton = document.getElementById("divineAccountsButton");
const greaterDevotionButton = document.getElementById("greaterDevotionButton");
const peoplesOfferingButton = document.getElementById("peoplesOfferingButton");

const passiveGoodwillDisplay = document.getElementById("passiveGoodwill");
const passiveGoodwillStatistic = document.getElementById("passiveGoodwillStatistic");
const cumulativeGoodwillStatistic = document.getElementById("cumulativeGoodwillStatistic");
const cumulativeGoodwillStatisticDisplay = document.getElementById("cumulativeGoodwillStatisticDisplay");
const cumulativeHarvestStatistic = document.getElementById("cumulativeHarvestStatistic");
const harvestRateStatistic = document.getElementById("harvestRateStatistic");

const communalPrayerSection = document.getElementById("communalPrayerSection");
const communalPrayerButton = document.getElementById("communalPrayerButton");
const communalPrayerCostDisplay = document.getElementById("communalPrayerCostDisplay");

const communalLabourSection = document.getElementById("communalLabourSection");
const communalLabourButton = document.getElementById("communalLabourButton");
const communalLabourCostDisplay = document.getElementById("communalLabourCostDisplay");

// Improvements
const organisedEffortSection = document.getElementById("organisedEffortSection");
const organisedEffortButton = document.getElementById("organisedEffortButton");

const improvedInfrastructureSection = document.getElementById("improvedInfrastructureSection");
const improvedInfrastructureButton = document.getElementById("improvedInfrastructureButton");

const prosperousSettlementSection = document.getElementById("prosperousSettlementSection");
const prosperousSettlementButton = document.getElementById("prosperousSettlementButton");

const woodlandClearingSection = document.getElementById("woodlandClearingSection");
const woodlandClearingButton = document.getElementById("woodlandClearingButton");

// Milestones
const institutionsMenuButton = document.querySelector('[data-panel="institutionsPanel"]');
const distributionSection = document.getElementById("distributionSection");
const goodwillResource = document.getElementById("goodwillResource");
const farmUpgradeSection = document.getElementById("farmUpgradeSection");

// Correspondences
const correspondenceList = document.getElementById("correspondenceList");
const correspondenceNotification = document.getElementById("correspondenceNotification");

const apothecaryTabNotification = document.getElementById("apothecaryTabNotification");

const institutionsNotification = document.getElementById("institutionsNotification");
const improvementsNotification = document.getElementById("improvementsNotification");

// Apothecary
const apothecaryTabButton = document.getElementById("apothecaryTabButton");

const apothecaryEstablishment = document.getElementById("apothecaryEstablishment");
const establishApothecaryButton = document.getElementById("establishApothecaryButton");

const apothecaryUpgrades = document.getElementById("apothecaryUpgrades");
const medicalRateDisplay = document.getElementById("medicalRate");
const medicalUpgradeCostDisplay = document.getElementById("medicalUpgradeCost");
const medicalUpgradeButton = document.getElementById("medicalUpgradeButton");

const abandonedClinicMessage = document.getElementById("abandonedClinicMessage");
const clinicRecyclingSection = document.getElementById("clinicRecyclingSection");
const clinicMultiplierDisplay = document.getElementById("clinicMultiplierDisplay");
const clinicRecyclingButton = document.getElementById("clinicRecyclingButton");

// -------------------------
// CORRESPONDENCE INBOX
// -------------------------

const portraits = {
    "THE BISHOP": "./images/portrait-bishop.png",
    "CARRIE, THE APOTHECARY": "./images/portrait-carrie.png",
    "BUTCHER": "./images/portrait-butcher.png"
};

const availableLetters = correspondences.filter(letter => letter.unlocked);

function renderCorrespondences() {
    correspondenceList.innerHTML = "";

    const availableLetters = correspondences.filter(letter => letter.unlocked);
    const hasUnreadLetters = correspondences.some(
        letter => letter.unlocked && !letter.read
    );

    correspondenceNotification.hidden = !hasUnreadLetters;

    // Empty Inbox
    if (availableLetters.length === 0) {
        correspondenceList.textContent = "You haven't received any letters in recent days. The town is so silent.";
        return;
    }

    // Render Letters
    availableLetters.forEach(letter => {
        if (letter.id === "bishop_phase_two_opening") {
            const separator = document.createElement("div");
            separator.classList.add("correspondence-separator");
            separator.textContent = "-----+-----+-----";
            correspondenceList.appendChild(separator);
        }

        const entry = document.createElement("div");
        entry.classList.add("correspondence-entry");

        const button = document.createElement("button");
        button.type = "button";

        const heading = document.createElement("div");
        heading.classList.add("correspondence-heading");

        const sender = document.createElement("span");
        sender.textContent = letter.sender.toUpperCase();

        const status = document.createElement("span");
        status.classList.add("correspondence-status");
        status.textContent = letter.read ? "[READ]" : "[NEW]";

        const subject = document.createElement("div");
        subject.classList.add("correspondence-subject");
        subject.textContent = letter.subject;

        const arrow = document.createElement("div");
        arrow.textContent = interfaceState.openCorrespondenceId === letter.id ? "v" : ">";

        heading.append(arrow, sender, subject);
        button.append(heading, status);

        // Read Status
        button.addEventListener("click", function() {

            if (interfaceState.openCorrespondenceId === letter.id) {
                interfaceState.openCorrespondenceId = null;
            } else {

                interfaceState.openCorrespondenceId = letter.id;
                if (!letter.read) {
                    letter.read = true;
                    if (letter.id === "council_phase_two_congratulations") {captureFinalGameStatistics();}

                    // Bishop's Introductory Letter
                    if (letter.id === "bishop_intro") {
                        institutionsMenuButton.hidden = false;
                        institutionsNotification.hidden = false;
                    }

                    // Bishops 100 Goodwill Letter
                    if (letter.id === "bishop_organised_effort") {
                        organisedEffort.unlocked = true;
                        improvementsNotification.hidden = false;
                        updateDisplay();
                    }

                    // Carrie's Introductory Letter
                    if (letter.id === "carrie_intro") {
                        apothecaryTabButton.hidden = false;
                        document.getElementById("apothecarySection").hidden = false;
                        apothecaryTabNotification.hidden = false;
                        institutionsNotification.hidden = false;
                        checkMilestones();
                    }

                    // Carrie's 50% Letter
                    if (letter.id === "carrie_before_50") {
                        console.log("Carrie's 50% letter read — attempting to unlock Bishop.");
                        unlockCorrespondence("bishop_before_50");
                    }

                    // Butcher's Quest Completion
                    if (letter.id === "butcher_market_conclusion") {
                        prosperousSettlement.unlocked = true;
                        improvementsNotification.hidden = false;
                        updateDisplay();
                        logDebugEvent("The Butcher's enterprise is established. Prosperous Settlement is now available.");
                    }

                    // Bishop's Final Phase One Letter
                    if (letter.id === "bishop_phase_final") {
                        woodlandClearing.unlocked = true;
                        woodlandClearingSection.hidden = false;
                        improvementsNotification.hidden = false;
                        updateDisplay();
                        logDebugEvent("The remaining woodland can now be cleared.");
                    }

                    // Carrie's Disappearance
                    if (letter.id === "butcher_phase_two_problems") {
                        carrieDisappeared = true;
                        apothecarySection.hidden = true;
                        abandonedClinicMessage.hidden = false;
                    }

                    // Wife's Glad All Over Letter
                    if (letter.id === "wife_phase_two_meat") {
                        abandonedClinicMessage.hidden = true;
                        clinicRecyclingSection.hidden = false;
                        institutionsNotification.hidden = false;
                    }

                    // Final Butcher Letter
                    if (letter.id === "butcher_phase_two_solution") {
                        checkPhaseTwoFinalCorrespondences();
                    }

                    // Final Bishop Letter
                    if (letter.id === "bishop_phase_two_lol") {
                        checkPhaseTwoFinalCorrespondences();
                    }

                    checkButcherMilestones();
                    checkPhaseTwoCorrespondences();
                }

            }
            renderCorrespondences();
        });
        entry.appendChild(button);

        // Render Letter
        if (interfaceState.openCorrespondenceId === letter.id) {
            const body = document.createElement("div");
            body.classList.add("correspondence-body");

            const portrait = document.createElement("img");
            portrait.classList.add("correspondence-portrait");
            portrait.src = portraits[letter.sender.toUpperCase()];
            portrait.alt = letter.sender;

            if (portrait.src && portraits[letter.sender.toUpperCase()]) {
                body.appendChild(portrait);
            }

            const message = document.createElement("p");
            message.textContent = letter.body;

            body.appendChild(message);
                        if (letter.id === "council_phase_two_congratulations" && finalGameStatistics !== null) {
                const statistics = document.createElement("div");
                statistics.classList.add("correspondence-statistics");

                const statisticsTitle = document.createElement("h3");
                statisticsTitle.textContent = "MASSBRIDGE: FINAL REPORT";
                statistics.appendChild(statisticsTitle);

                const statisticsData = [
                    ["Total Playtime", formatPlaytime(finalGameStatistics.totalPlaytime)],
                    ["Goodwill Generated", Math.floor(finalGameStatistics.goodwillGenerated).toLocaleString()],
                    ["Harvest Produced", Math.floor(finalGameStatistics.harvestProduced).toLocaleString()],
                    ["Prayers Offered", finalGameStatistics.prayersOffered.toLocaleString()],
                    ["Gold Reserves", finalGameStatistics.goldReserves.toFixed(2)],
                    ["Harvest Reserves", finalGameStatistics.harvestReserves.toFixed(2)],
                ];

                statisticsData.forEach(([label, value]) => {
                    const line = document.createElement("p");
                    line.textContent = `${label}: ${value}`;
                    statistics.appendChild(line);
                });

                body.appendChild(statistics);
            }
            entry.appendChild(body);
        }

        correspondenceList.appendChild(entry);
    });
}

function unlockCorrespondence(letterId) {
    const letter = correspondences.find(item => item.id === letterId);
    if (!letter || letter.unlocked) return;
    letter.unlocked = true;
    renderCorrespondences();
    addNotification("New correspondence from " + letter.sender + ": " + letter.subject);
    logDebugEvent("New correspondence received from " + letter.sender + ".");
}

function recordPhaseTwoUpgradePurchase() {
    if (!phaseTwoStarted) return;

    phaseTwoUpgradePurchases++;

    if (phaseTwoUpgradePurchases >= 1) {
        unlockCorrespondence("butcher_phase_two_opening");
    }
    if (phaseTwoUpgradePurchases >= 2) {
        unlockCorrespondence("bishop_phase_two_expansion");
    }
    if (phaseTwoUpgradePurchases >= 3) {
        unlockCorrespondence("carrie_phase_two_discovery");
    }

    checkPhaseTwoCorrespondences();

    if (phaseTwoUpgradePurchases >= 9) {
        checkPhaseTwoFinalCorrespondences();
    }
}

function checkPhaseTwoCorrespondences() {
    const carrieRead = correspondences.some(letter => letter.id === "carrie_phase_two_discovery" && letter.read);
    const butcherRead = correspondences.some(letter => letter.id === "butcher_phase_two_problems" && letter.read);
    const wifeRead = correspondences.some(letter => letter.id === "wife_phase_two_meat" && letter.read);

    if (phaseTwoUpgradePurchases >= 4 && carrieRead) {unlockCorrespondence("butcher_phase_two_problems");}
    if (phaseTwoUpgradePurchases >= 5 && butcherRead) {unlockCorrespondence("bishop_phase_two_inquiry");}
    if (phaseTwoUpgradePurchases >= 7 && wifeRead) {unlockCorrespondence("washerwoman_phase_two_delight");}
}

function checkPhaseTwoFinalCorrespondences() {
    const finalButcherRead = correspondences.some(letter => letter.id === "butcher_phase_two_solution" && letter.read);
    const finalBishopRead = correspondences.some(letter => letter.id === "bishop_phase_two_lol" && letter.read);

    if (phaseTwoUpgradePurchases >= 9 && finalButcherRead) {unlockCorrespondence("bishop_phase_two_lol");}
    if (phaseTwoUpgradePurchases >= 10 && finalBishopRead) {unlockCorrespondence("council_phase_two_congratulations");}
}

function captureFinalGameStatistics() {
    if (finalGameStatistics !== null) return;

    finalGameStatistics = {
        totalPlaytime: Date.now() - gameStartTime,
        goodwillGenerated: cumulativeGoodwillGenerated,
        harvestProduced: cumulativeHarvestGenerated,
        prayersOffered: playerActivity.prayers,
        goldReserves: resources.gold,
        harvestReserves: resources.harvest,
        phaseTwoUpgrades: phaseTwoUpgradePurchases,
        finalPlague: resources.plague
    };
}

function formatPlaytime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// -------------------------
// DISPLAY UPDATES
// -------------------------

function updateDebugResources() {
    debugGoodwill.textContent = resources.goodwill.toFixed(2);
    debugGold.textContent = resources.gold.toFixed(2);
    debugHarvest.textContent = resources.harvest.toFixed(2);
    debugPlague.textContent = resources.plague.toFixed(2) + "%";
}

function updateDebugProduction() {
    debugFarmRate.textContent = farming.farmRate.toFixed(2);
    debugFoodConsumption.textContent = farming.foodConsumption.toFixed(2);
    debugGoodwillRate.textContent = playerActivity.goodwillPerSecond.toFixed(2);
    debugPrayerPower.textContent = playerActivity.goodwillPerPrayer.toFixed(2);
    debugGoodwillAllocation.textContent = resourceDistribution.goodwillAllocation + "%";
}

function updateDebugPlague() {
    const goodwillRequired = calculatePlagueCost();
    debugPlagueLevel.textContent = resources.plague.toFixed(2) + "%";
    debugPlagueProgress.textContent = plagueProgression.reductionProgress.toFixed(2);
    debugPlagueCost.textContent = goodwillRequired.toFixed(2);
    debugPlagueMultiplier.textContent = plagueProgression.costMultiplier.toFixed(2);
}

function updateDebugUpgrades() {
    debugPrayerUpgrade.textContent = playerActivity.goodwillPerPrayer > 1 ? "Upgraded" : "Default";
    debugCommunalPrayer.textContent = playerActivity.goodwillPerSecond > 0 ? "Established" : "Not established";
    debugCultivation.textContent = improvedCultivation.purchased ? "Purchased" : "Not purchased";
    debugBishop.textContent = storyMilestones.bishopArrived ? "Arrived" : "Not arrived";
}

function logDebugEvent(message) {
    const event = document.createElement("li");
    const timestamp = new Date().toLocaleDateString();
    event.textContent = `[${timestamp}] ${message}`;
    debugEventList.prepend(event);
    while (debugEventList.children.length > 20) {
        debugEventList.removeChild(debugEventList.lastChild);
    }
}

function updateDisplay() {
    updateResourceDisplays();
    updateDistributionDisplay();
    updateUpgradeButtons();

    // Improvements
    organisedEffortSection.hidden = !organisedEffort.unlocked;
    improvedInfrastructureSection.hidden = resources.plague > improvedInfrastructure.unlockedRequirement;
    prosperousSettlementSection.hidden = !prosperousSettlement.unlocked;
    woodlandClearingSection.hidden = !woodlandClearing.unlocked;
    woodlandClearingButton.disabled = woodlandClearing.purchased ||
    cumulativeGoodwillGenerated < woodlandClearing.goodwillCost ||
    resources.gold < woodlandClearing.goldCost ||
    resources.harvest < woodlandClearing.harvestCost;

    // Debug Updates
    updateDebugResources();
    updateDebugProduction();
    updateDebugPlague();
    updateDebugUpgrades();
}

function updateResourceDisplays() {
    // Main Resources
    goodwillDisplay.textContent = resources.goodwill.toFixed(2);
    
    let displayedGoodwillRate = playerActivity.goodwillPerSecond;

    if (organisedEffort.purchased) {displayedGoodwillRate *= organisedEffort.goodwillMultiplier;}
    if (greaterDevotion.purchased) {displayedGoodwillRate *= greaterDevotion.multiplier;}

    passiveGoodwillDisplay.textContent = displayedGoodwillRate.toFixed(2);

    goldDisplay.textContent = resources.gold.toFixed(2);
    
    harvestDisplay.textContent = resources.harvest;
    let displayedHarvestRate = farming.farmRate;

    if (improvedInfrastructure.purchased) {displayedHarvestRate *= improvedInfrastructure.harvestMultiplier;}

    displayedHarvestRate *= clinicProductionMultiplier;

    harvestRateStatistic.textContent = `Harvest per second: ${displayedHarvestRate.toFixed(2)}`;    cumulativeHarvestStatistic.textContent = `Total Harvest produced: ${Math.floor(cumulativeHarvestGenerated).toLocaleString()}`;
    
    plagueDisplay.textContent = resources.plague.toFixed(2);
    plagueFill.style.width = resources.plague + "%";

    // Phase Progression Display
    plagueProgressionDisplay.hidden = phaseTwoStarted;
    plagueBar.hidden = phaseTwoStarted;

    goodwillProgressionDisplay.hidden = !phaseTwoStarted;
    cumulativeGoodwill.textContent = Math.floor(cumulativeGoodwillGenerated).toLocaleString();
    cumulativeGoodwillStatisticDisplay.textContent = Math.floor(cumulativeGoodwillGenerated).toLocaleString();

    // Player Activity
    prayerCountDisplay.textContent = playerActivity.prayers;
    prayerPowerDisplay.textContent = playerActivity.goodwillPerPrayer.toFixed(0);

    // Production
    harvestSectionDisplay.textContent = resources.harvest.toFixed(2);

    // Upgrade Costs
    medicalUpgradeCostDisplay.textContent = medicalUpgrades.cost;
    communalPrayerCostDisplay.textContent = communalPrayer.cost;
    communalLabourCostDisplay.textContent = communalLabour.cost;
    prayerUpgradeCostDisplay.textContent = devotionalTraining.upgradeCost;

    // Medical Treatment
    medicalRateDisplay.textContent = medicalUpgrades.plagueRate.toFixed(3);
}

function calculateDistribution() {
    let adjustedFarmRate = farming.farmRate;

    if (improvedInfrastructure.purchased) {
        adjustedFarmRate *= improvedInfrastructure.harvestMultiplier;
    }

    const surplus = Math.max(0, adjustedFarmRate - farming.foodConsumption);
    const offerings = surplus * (resourceDistribution.goodwillAllocation / 100);
    const trade = surplus - offerings;

    return {
        surplus: surplus,
        offerings: offerings,
        trade: trade
    };
}


function updateDistributionDisplay() {
    let distribution = calculateDistribution();
    goodwillAllocationDisplay.textContent = resourceDistribution.goodwillAllocation + "%";
    surplusDisplay.textContent = distribution.surplus.toFixed(3);
    offeringAmountDisplay.textContent = distribution.offerings.toFixed(3);
    tradeAmountDisplay.textContent = distribution.trade.toFixed(3);
    offeringGoodwillDisplay.textContent = (distribution.offerings * resourceDistribution.goodwillPerHarvest).toFixed(3);
    tradeGoldDisplay.textContent = (distribution.trade * resourceDistribution.goldPerHarvest).toFixed(3);
}

updateDisplay();

// -------------------------
// RESOURCE GENERATION
// -------------------------

function calculatePlagueCost() {
    return plagueProgression.baseCost * Math.pow(plagueProgression.costMultiplier, 100 - resources.plague);
}

function generateGoodwill(amount) {
    let adjustedAmount = amount * clinicProductionMultiplier;

    // Multiplier Upgrade
    if (organisedEffort.purchased) {adjustedAmount *= organisedEffort.goodwillMultiplier;}
    if (greaterDevotion.purchased) {adjustedAmount *= greaterDevotion.multiplier;}

    resources.goodwill += adjustedAmount;
    cumulativeGoodwillGenerated += adjustedAmount;

    // Bishop's Organised Effort Letter
    if (cumulativeGoodwillGenerated >= 100) {unlockCorrespondence("bishop_organised_effort");}

    let goodwillRequired = calculatePlagueCost();
    plagueProgression.reductionProgress += adjustedAmount;
    
    while (plagueProgression.reductionProgress >= goodwillRequired && resources.plague > 0) {
        plagueProgression.reductionProgress -= goodwillRequired;
        resources.plague -= 1;
        
        if (resources.plague === 0) {addNotification("I can see clearly now");}
        goodwillRequired = calculatePlagueCost();
    }

    resources.plague = Math.max(0, resources.plague);

    if (resources.plague <= storyMilestones.apothecaryPlagueMilestone && !storyMilestones.apothecaryArrived) {
        storyMilestones.apothecaryArrived = true;
        unlockCorrespondence("carrie_intro");
        logDebugEvent("Carrie, the Apothecary has sent a correspondence.");
    }

    checkButcherMilestones();
    checkApothecaryMilestones();
    checkWifeMilestones();
    checkWasherwomanMilestones();
}

// -------------------------
// PLAYER ACTIONS
// -------------------------

function pray() {
    playerActivity.prayers++;
    generateGoodwill(playerActivity.goodwillPerPrayer);
    checkMilestones();
    updateDisplay();
    logDebugEvent("Player prayed to Florence.")
}

// -------------------------
// MILESTONES
// -------------------------

function checkMilestones() {
    // Butcher Introduction
    if (playerActivity.prayers >= 5) {
        unlockCorrespondence("butcher_intro");
    }

    // Your Wife Introduction
    if (playerActivity.prayers >= 10) {
        unlockCorrespondence("wife_intro");
    }

    // Washerwoman Introduction
    if (playerActivity.prayers >= 15) {
        unlockCorrespondence("washerwoman_intro");
    }

    // Wickenstead Council Introduction
    if (playerActivity.prayers >= 20) {
        unlockCorrespondence("wickenstead_intro");
    }

    if (playerActivity.prayers >= storyMilestones.bishopPrayerMilestone && storyMilestones.bishopArrived === false) {
        storyMilestones.bishopArrived = true;
        unlockCorrespondence("bishop_intro");
        goodwillResource.hidden = false;
        communalPrayerSection.hidden = false;
        communalLabourSection.hidden = false;

        logDebugEvent("Milestone reached: The Bishop has arrived.");
    }

    // Butcher Quest Introduction
    const carrieIntroduction = correspondences.find(
        correspondence => correspondence.id === "carrie_intro"
    );

    if (carrieIntroduction && carrieIntroduction.read) {
        unlockCorrespondence("butcher_market_intro");
    }
}

function checkButcherMilestones() {
    const intro = correspondences.find(letter => letter.id === "butcher_market_intro");
    const orders = correspondences.find(letter => letter.id === "butcher_market_orders");
    const oldHabits = correspondences.find(letter => letter.id === "butcher_old_habits");

    if (intro && intro.read && resources.plague <= 60) {
        unlockCorrespondence("butcher_market_orders");
    }

    if (orders && orders.read && resources.plague <= 40) {
        unlockCorrespondence("butcher_old_habits");
    }

    if (oldHabits && oldHabits.read && resources.plague <= 20) {
        unlockCorrespondence("butcher_market_conclusion");
    }
}

function checkApothecaryMilestones() {
    // Carrie's letter before 50% plague
    if (
        !storyMilestones.carrieBefore50Checked &&
        resources.plague <= 50
    ) {
        storyMilestones.carrieBefore50Checked = true;
        if (medicalUpgrades.purchases >= 3) {
            unlockCorrespondence("carrie_before_50");
        } else {
            unlockCorrespondence("bishop_before_50");
        }
    }
    // Carrie's letter before 25% plague
    if (
        !storyMilestones.carrieBefore25Checked &&
        resources.plague <= 25
    ) {
        storyMilestones.carrieBefore25Checked = true;

        if (medicalUpgrades.purchases >= 5) {
            unlockCorrespondence("carrie_before_25");
        }
    }
    // Carrie's letter before 10% plague
    if (
        !storyMilestones.carrieBefore10Checked &&
        resources.plague <= 10
    ) {
        storyMilestones.carrieBefore10Checked = true;

        if (medicalUpgrades.purchases >= 7) {
            unlockCorrespondence("carrie_before_10");
        }
    }
    
    // Carrie's conclusion at 0% plague
    if (
        !storyMilestones.carrieConclusionChecked &&
        resources.plague <= 0
    ) {
        storyMilestones.carrieConclusionChecked = true;

        if (
            correspondences.find(letter => letter.id === "carrie_before_50").unlocked &&
            correspondences.find(letter => letter.id === "carrie_before_25").unlocked &&
            correspondences.find(letter => letter.id === "carrie_before_10").unlocked
        ) {
            unlockCorrespondence("carrie_conclusion_revelation");
        } else {
            unlockCorrespondence("carrie_conclusion_uncertain");
        }
    }

    // Bishop's final Phase One letter at 0% plague
    if (
        resources.plague <= 0 &&
        !correspondences.find(letter => letter.id === "bishop_phase_final").unlocked
    ) {
        unlockCorrespondence("bishop_phase_final");
    }
}

function checkWifeMilestones() {
    // Wife's letter at 30% plague
    if (
        !storyMilestones.wifeBefore30Checked &&
        resources.plague <= 30
    ) {
        storyMilestones.wifeBefore30Checked = true;
        unlockCorrespondence("wife_before_30");
    }
}

function checkWasherwomanMilestones() {
    // Washerwoman's letter at 15% plague
    if (
        !storyMilestones.washerwomanBefore15Checked &&
        resources.plague <= 15
    ) {
        storyMilestones.washerwomanBefore15Checked = true;
        unlockCorrespondence("washerwoman_before_15");
    }
}

// -------------------------
// UPGRADE MANAGEMENT
// -------------------------

function updateUpgradeButtons() {
    prayerUpgradeButton.disabled = resources.gold < devotionalTraining.upgradeCost;

    communalPrayerButton.disabled = resources.goodwill < communalPrayer.cost;
    communalLabourButton.disabled = resources.goodwill < communalLabour.cost;

    divineAccountsButton.disabled = resources.harvest < divineAccounts.cost || divineAccounts.purchased;
    divineAccountsButton.textContent = divineAccounts.purchased ? "Purchased" : "Purchase";

    greaterDevotionButton.disabled = resources.harvest < greaterDevotion.cost || greaterDevotion.purchased;
    greaterDevotionButton.textContent = greaterDevotion.purchased ? "Purchased" : "Purchase";

    peoplesOfferingButton.disabled = resources.harvest < peoplesOffering.cost || peoplesOffering.purchased;
    peoplesOfferingButton.textContent = peoplesOffering.purchased ? "Purchased" : "Purchase";

    agriculturalLedgerButton.disabled = resources.gold < agriculturalLedger.cost || agriculturalLedger.purchased;
    agriculturalLedgerButton.textContent = agriculturalLedger.purchased ? "Purchased" : "Purchase";

    marketExpansionButton.disabled = resources.gold < marketExpansion.cost || marketExpansion.purchased;
    marketExpansionButton.textContent = marketExpansion.purchased ? "Purchased" : "Purchase";

    farmUpgradeButton.disabled = resources.gold < improvedCultivation.cost || improvedCultivation.purchased;
    farmUpgradeButton.textContent = improvedCultivation.purchased ? "Purchased" : "Purchase";

    establishApothecaryButton.disabled = resources.gold < apothecary.establishmentCost || apothecary.established;
    medicalUpgradeButton.disabled = !apothecary.established || resources.gold < medicalUpgrades.cost;
    
    // Improvements (universal upgrades)
    organisedEffortButton.disabled =
        resources.goodwill < organisedEffort.goodwillCost ||
        resources.gold < organisedEffort.goldCost ||
        resources.harvest < organisedEffort.harvestCost ||
        organisedEffort.purchased;
        organisedEffortButton.textContent = organisedEffort.purchased ? "Established" : "Establish";

    improvedInfrastructureButton.disabled =
        resources.goodwill < improvedInfrastructure.goodwillCost ||
        resources.gold < improvedInfrastructure.goldCost ||
        resources.harvest < improvedInfrastructure.harvestCost ||
        improvedInfrastructure.purchased;
        improvedInfrastructureButton.textContent = improvedInfrastructure.purchased ? "Established" : "Establish";

    prosperousSettlementButton.disabled =
        resources.goodwill < prosperousSettlement.goodwillCost ||
        resources.gold < prosperousSettlement.goldCost ||
        resources.harvest < prosperousSettlement.harvestCost ||
        prosperousSettlement.purchased ||
        !prosperousSettlement.unlocked;
        prosperousSettlementButton.textContent = prosperousSettlement.purchased ? "Established" : "Establish";

    woodlandClearingButton.disabled =
        !woodlandClearing.unlocked ||
        cumulativeGoodwillGenerated < woodlandClearing.goodwillCost ||
        resources.gold < woodlandClearing.goldCost ||
        resources.harvest < woodlandClearing.harvestCost ||
        woodlandClearing.purchased;
        woodlandClearingButton.textContent = woodlandClearing.purchased ? "Complete" : "Begin";
}

// CONSTANT UPGRADE SYSTEMS
function buyPrayerUpgrade() {
    if (resources.gold >= devotionalTraining.upgradeCost) {
        resources.gold -= devotionalTraining.upgradeCost;

        playerActivity.goodwillPerPrayer += devotionalTraining.upgradeAmount;
        devotionalTraining.upgradeCost = Math.ceil(devotionalTraining.upgradeCost * devotionalTraining.costMultiplier);

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("Devotional Training improved. Goodwill per prayer: " + playerActivity.goodwillPerPrayer + ".");
    }
}

function buyCommunalPrayer() {
    if (resources.goodwill >= communalPrayer.cost) {
        resources.goodwill -= communalPrayer.cost;
        
        playerActivity.goodwillPerSecond += communalPrayer.amount;
        
        communalPrayer.cost = Math.ceil(communalPrayer.cost * communalPrayer.costMultiplier);
        communalPrayer.amount *= communalPrayer.amountMultiplier;
        
        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("Communal Prayer established. Goodwill generation is now " + playerActivity.goodwillPerSecond.toFixed(2) + " per second.");
    }
}

function buyCommunalLabour() {
    if (resources.goodwill >= communalLabour.cost) {
        resources.goodwill -= communalLabour.cost;

        farming.farmRate += communalLabour.amount;
        communalLabour.cost = Math.ceil(communalLabour.cost * communalLabour.costMultiplier);

        recordPhaseTwoUpgradePurchase();
        
        distributionSection.hidden = false;
        farmUpgradeSection.hidden = false;
        
        updateDisplay();
        addNotification("Communal Labour established. Farm production is now " + farming.farmRate.toFixed(2) + " per second.");
    }
}

// ONE-TIME INSTITUTION UPGRADES
function buyDivineAccounts() {
    if (resources.harvest >= divineAccounts.cost && !divineAccounts.purchased) {
        resources.harvest -= divineAccounts.cost;

        divineAccounts.purchased = true;
        cumulativeGoodwillStatistic.hidden = false;
        passiveGoodwillStatistic.hidden = false;

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("You can count on me");
    }
}

function buyGreaterDevotion() {
    if (resources.harvest >= greaterDevotion.cost && !greaterDevotion.purchased) {
        resources.harvest -= greaterDevotion.cost;

        greaterDevotion.purchased = true;

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("You ain't seen nothing yet");
    }
}

function buyPeoplesOffering() {
    if (resources.harvest >= peoplesOffering.cost && !peoplesOffering.purchased) {
        resources.harvest -= peoplesOffering.cost;
        resources.gold += peoplesOffering.reward;

        peoplesOffering.purchased = true;

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("You can get it if you really want");
    }
}

function buyFarmUpgrade() {
    if (resources.gold >= improvedCultivation.cost && !improvedCultivation.purchased) {
        resources.gold -= improvedCultivation.cost;
        farming.farmRate += improvedCultivation.amount;

        improvedCultivation.purchased = true;
        
        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("Here comes the sun");
    }
}

function buyAgriculturalLedger() {
    if (resources.gold >= agriculturalLedger.cost && !agriculturalLedger.purchased) {
        resources.gold -= agriculturalLedger.cost;

        agriculturalLedger.purchased = true;
        harvestRateStatistic.hidden = false;
        cumulativeHarvestStatistic.hidden = false;

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("The things we do for love");
    }
}

function buyMarketExpansion() {
    if (resources.gold >= marketExpansion.cost && !marketExpansion.purchased) {
        resources.gold -= marketExpansion.cost;
        resources.harvest += marketExpansion.reward;
        cumulativeHarvestGenerated += marketExpansion.reward;

        marketExpansion.purchased = true;

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("Give a litle bit");
    }
}

// MEDICINE PROGRESSION
function establishApothecary() {
    if (resources.gold >= apothecary.establishmentCost && !apothecary.established) {
        resources.gold -= apothecary.establishmentCost;
        
        apothecary.established = true;
        apothecaryEstablishment.hidden = true;
        apothecaryUpgrades.hidden = false;

        updateDisplay();
        addNotification("Reach out, I'll be there");
    }
}

function buyMedicalUpgrade() {
    if (resources.gold >= medicalUpgrades.cost && apothecary.established) {
        resources.gold -= medicalUpgrades.cost;

        medicalUpgrades.purchases++;
        medicalUpgrades.plagueRate += medicalUpgrades.amount;
        medicalUpgrades.cost = Math.ceil(medicalUpgrades.cost * medicalUpgrades.costMultiplier);

        updateDisplay();
        addNotification("Medical treatment improved. Plague reduction is now " + medicalUpgrades.plagueRate.toFixed(3) + "% per second.");
    }
}

// UNIVERSAL UPGRADES
function buyOrganisedEffort() {
    if (
        organisedEffort.unlocked &&
        resources.goodwill >= organisedEffort.goodwillCost &&
        resources.gold >= organisedEffort.goldCost &&
        resources.harvest >= organisedEffort.harvestCost &&
        !organisedEffort.purchased
    ) {
        resources.goodwill = resources.goodwill - organisedEffort.goodwillCost;
        resources.gold = resources.gold - organisedEffort.goldCost;
        resources.harvest = resources.harvest - organisedEffort.harvestCost;
        organisedEffort.purchased = true;

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("All you need is love");
    }
}

function buyImprovedInfrastructure() {
    if (
        resources.plague <= improvedInfrastructure.unlockedRequirement &&
        resources.goodwill >= improvedInfrastructure.goodwillCost &&
        resources.gold >= improvedInfrastructure.goldCost &&
        resources.harvest >= improvedInfrastructure.harvestCost &&
        !improvedInfrastructure.purchased
    ) {
        resources.goodwill = resources.goodwill - improvedInfrastructure.goodwillCost;
        resources.gold = resources.gold - improvedInfrastructure.goldCost;
        resources.harvest = resources.harvest - improvedInfrastructure.harvestCost;
        improvedInfrastructure.purchased = true;

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("Why do you build me up, Buttercup, baby");
    }
}

function buyProsperousSettlement() {
    if (
        prosperousSettlement.unlocked &&
        resources.goodwill >= prosperousSettlement.goodwillCost &&
        resources.gold >= prosperousSettlement.goldCost &&
        resources.harvest >= prosperousSettlement.harvestCost &&
        !prosperousSettlement.purchased
    ) {
        resources.goodwill = resources.goodwill - prosperousSettlement.goodwillCost;
        resources.gold = resources.gold - prosperousSettlement.goldCost;
        resources.harvest = resources.harvest - prosperousSettlement.harvestCost;
        prosperousSettlement.purchased = true;

        recordPhaseTwoUpgradePurchase();

        updateDisplay();
        addNotification("Money, money, money, must be funny");
    }
}

function buyWoodlandClearing() {
    if (
        woodlandClearing.unlocked &&
        cumulativeGoodwillGenerated >= woodlandClearing.goodwillCost &&
        resources.gold >= woodlandClearing.goldCost &&
        resources.harvest >= woodlandClearing.harvestCost &&
        !woodlandClearing.purchased
    ) {
        resources.gold -= woodlandClearing.goldCost;
        resources.harvest -= woodlandClearing.harvestCost;
        woodlandClearing.purchased = true;
        phaseTwoStarted = true;

        unlockCorrespondence("bishop_phase_two_opening");

        updateDisplay();
        addNotification("Something's gotten hold of my heart");
    }
}

// -------------------------
// EVENT LISTENERS
// -------------------------

// Debug Toggle
debugToggle.addEventListener("click", function() {
    debugPanel.hidden = !debugPanel.hidden;
})

prayButton.addEventListener("click", pray);
prayerUpgradeButton.addEventListener("click", buyPrayerUpgrade);
farmUpgradeButton.addEventListener("click", buyFarmUpgrade);
communalPrayerButton.addEventListener("click", buyCommunalPrayer);
communalLabourButton.addEventListener("click", buyCommunalLabour);

// Improvements
organisedEffortButton.addEventListener("click", buyOrganisedEffort);
improvedInfrastructureButton.addEventListener("click", buyImprovedInfrastructure);
prosperousSettlementButton.addEventListener("click", buyProsperousSettlement);
woodlandClearingButton.addEventListener("click", buyWoodlandClearing);

establishApothecaryButton.addEventListener("click", establishApothecary);

medicalUpgradeButton.addEventListener("click", buyMedicalUpgrade);

goodwillAllocationSlider.addEventListener("input", function() {
    resourceDistribution.goodwillAllocation = Number(goodwillAllocationSlider.value);
    updateDisplay();
});

clinicRecyclingButton.addEventListener("click", () => {
    if (clinicRecycled) return;

    clinicProductionMultiplier = 1 + (medicalPlagueReduced / 100);
    clinicMultiplierDisplay.textContent = ((clinicProductionMultiplier - 1) * 100).toFixed(1) + "%";
    
    addNotification("Clinic recycled. Permanent production bonus: +" + ((clinicProductionMultiplier - 1) * 100).toFixed(1) + "%.");
    addNotification("The times they are a-changin'");

    clinicRecycled = true;
    clinicRecyclingButton.hidden = true;
    apothecaryTabNotification.hidden = true;
    apothecaryTabButton.classList.add("recycled");

    unlockCorrespondence("butcher_phase_two_solution");
});

// -------------------------
// GAME LOOP
// -------------------------

function updateHarvest() {
    let adjustedFarmRate = farming.farmRate;

    if (improvedInfrastructure.purchased) {adjustedFarmRate *= improvedInfrastructure.harvestMultiplier;}

    resources.harvest += adjustedFarmRate * clinicProductionMultiplier;
    cumulativeHarvestGenerated += adjustedFarmRate * clinicProductionMultiplier;

    resources.harvest -= farming.foodConsumption;
    resources.harvest = Math.max(0, resources.harvest);
}

function processDistribution() {
    const distribution = calculateDistribution();
    const goodwillGenerated = distribution.offerings * resourceDistribution.goodwillPerHarvest;
    const goldGenerated = distribution.trade * resourceDistribution.goldPerHarvest;
    
    let adjustedGoldGenerated = goldGenerated * clinicProductionMultiplier;

    if (prosperousSettlement.purchased) {adjustedGoldGenerated *= prosperousSettlement.goldMultiplier;}

    generateGoodwill(goodwillGenerated);
    
    resources.gold += adjustedGoldGenerated;
}

function applyMedicalTreatment() {
    if (!apothecary.established) return;

    const plagueBeforeTreatment = resources.plague;

    resources.plague *= Math.max(0, 1 - medicalUpgrades.plagueRate);

    medicalPlagueReduced += plagueBeforeTreatment - resources.plague;

    checkApothecaryMilestones();
}

function gameTick() {
    generateGoodwill(playerActivity.goodwillPerSecond);
    updateHarvest();
    processDistribution();
    applyMedicalTreatment();

    updateDisplay();
}

setInterval(gameTick, 1000);

// -------------------------
// PAGE STYLING (NON-GAME)
// -------------------------

const gameHeader = document.getElementById("gameHeader");
const playButton = document.getElementById("playButton");

const gameContent = document.getElementById("gameContent");
const welcomeButton = document.getElementById("welcomeButton");

const gameStarted = localStorage.getItem("florenceSayStarted");

// Autoload
if (gameStarted === "true") {
    gameHeader.classList.add("started");
    gameContent.hidden = false;
    console.log("Returning player detected. Welcome screen skipped.");
}

// Collapsed Header
playButton.addEventListener("click", function() {
    console.log("Game started.");
    localStorage.setItem("florenceSayStarted", "true");
    gameHeader.classList.add("started");
    gameContent.hidden = false;
});

// Welcome Screen Return
welcomeButton.addEventListener("click", function() {
    console.log("Returning to welcome screen.");
    localStorage.removeItem("florenceSayStarted");
    gameHeader.classList.remove("started");
    gameContent.hidden = true;
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// Menu Navigation
const menuButtons = document.querySelectorAll(".menu-button");
const menuPanels = document.querySelectorAll(".menu-panel");

function openMenu(panelId) {
    menuPanels.forEach(panel => {
        panel.hidden = panel.id !== panelId;
    });
    menuButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.panel === panelId
        );
    });

    // Alerts player if there's a new institution
    if (panelId === "institutionsPanel") {
        institutionsNotification.hidden = true;
    }

    // Alerts player if there's a new universal upgrade
    if (panelId === "improvementsPanel") {
        improvementsNotification.hidden = true;
    }
}

menuButtons.forEach(button => {
    button.addEventListener("click", function() {
        openMenu(button.dataset.panel);
    });
});

const latestNotificationButton = document.getElementById("latestNotificationButton");

latestNotificationButton.addEventListener("click", function() {
    openMenu("notificationHistoryPanel");
});

// Institution Tab Navigation
const institutionTabButtons = document.querySelectorAll(".institution-tab");
const institutionTabPanels = document.querySelectorAll(".institution-content");

function openInstitutionTab(tabId) {
    if (tabId === "apothecaryTab" && clinicRecycled) return;

    institutionTabPanels.forEach(panel => {
        panel.hidden = panel.id !== tabId;
    });

    institutionTabButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.institution === tabId
        );
    });

    if (tabId === "apothecaryTab") {
        apothecaryTabNotification.hidden = true;

        const needlesAndPins = correspondences.find(
            letter => letter.id === "butcher_phase_two_problems"
        );

        if (
            carrieDisappeared &&
            !clinicVisitedAfterDisappearance &&
            needlesAndPins &&
            needlesAndPins.unlocked
        ) {
            clinicVisitedAfterDisappearance = true;
            unlockCorrespondence("wife_phase_two_meat");
            apothecaryTabNotification.hidden = false;
            correspondenceNotification.hidden = false;
        }
    }
}

institutionTabButtons.forEach(button => {
    button.addEventListener("click", function() {
        openInstitutionTab(button.dataset.institution);
    });
});

openInstitutionTab("shrineTab");

// -------------------------
// TESTING OVERRIDE
// -------------------------

if (testing.startAt !== null) {
    storyMilestones.bishopArrived = true;

    // Bishop Unlocks
    goodwillResource.hidden = false;
    communalPrayerSection.hidden = false;
    communalLabourSection.hidden = false;

    unlockCorrespondence("bishop_intro");

    // Carrie Unlocks
    if (testing.startAt === "carrie_intro") {
        storyMilestones.apothecaryArrived = true;
        unlockCorrespondence("carrie_intro");
    }

    unlockCorrespondence(testing.startAt);
    logDebugEvent("TEST MODE: Progression override active.");
}

// Resource Summoning (God Mode)
function debugGiveResource(resource, amount) {
    if (!(resource in resources)) {
        console.warn("Unknown resource:", resource);
        return;
    }

    if (typeof amount !== "number" || !Number.isFinite(amount)) {
        console.warn("Please enter a valid number.");
        return;
    }

    resources[resource] += amount;
    updateDisplay();

    console.log(
        "Debug: Added " + amount + " " + resource +
        ". New balance: " + resources[resource]
    );
}

// Same as the Above (Shiny)
function debugSetCumulativeGoodwill(amount) {
    if (typeof amount !== "number" || !Number.isFinite(amount)) {
        console.warn("Please enter a valid number.");
        return;
    }

    cumulativeGoodwillGenerated = amount;
    updateDisplay();

    console.log(
        "Debug: Cumulative Goodwill set to " +
        cumulativeGoodwillGenerated
    );
}
// -------------------------
// INITIALISE GAME
// -------------------------

openMenu("correspondencesPanel");
renderCorrespondences();