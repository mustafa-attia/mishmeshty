export const experienceConfig = {
  recipientName: "Mishmeshti",
  welcome: {
    title: "Something Special For You",
    subtitle: "Made with love, just for you.",
    button: "Open Your Gift",
  },
  password: {
    title: "Before We Begin...",
    description: "A little secret is waiting for you.",
    placeholder: "Enter the secret",
    button: "Unlock",
  },
  main: {
    title: "For The Most Special Person",
    recipientName: "Mishmeshti",
    subtitle: "You make ordinary moments feel extraordinary.",
  },
  letter: {
    title: "A Little Message For You",
    message: `Dear Mishmeshti,

I don't know if words will ever be enough to explain how special you are to me.

You bring a kind of happiness into my life that is difficult to describe.

Every little moment becomes more meaningful when you're part of it.

I hope this little experience reminds you how precious you are.

You deserve happiness, love, peace, and all the beautiful things this world has to offer.

Always remember that you are someone truly special.

With all my love.`,
  },
  questions: [
    {
      id: "special",
      question: "Do you know how special you are?",
      options: [
        { label: "Of course!", response: "Good! Because you deserve to know it every single day." },
        { label: "Maybe...", response: "Then let me remind you: you're absolutely wonderful." },
        { label: "Tell me more!", response: "You're one of the most beautiful parts of my world." },
      ],
    },
    {
      id: "smile",
      question: "Will you keep smiling?",
      options: [
        { label: "Always ❤️", response: "That is the most beautiful answer." },
        { label: "I'll try!", response: "That's enough. I'll be cheering for your smile every day." },
      ],
    },
  ],
  music: {
    title: "Our Special Song",
    artist: "Made for Mishmeshti",
    source: "/audio/our-song.mp3",
  },
  final: {
    lineOne: "And that's just a little reminder...",
    lineTwo: "You are truly special, Mishmeshti.",
    signoff: "With Love ❤️",
    replay: "Experience It Again",
  },
  flower: {
    introSeconds: 6.5,
  },
  apology: {
    intro: {
      lineOne: "عندي كلام صغير عايز أقولهولك...",
      lineTwo: "ممكن تسمعيني يا منوش؟ ❤️",
      button: "افتحي رسالتي",
    },
    message: `يا منة ❤️

أنا عارف إن الفترة الأخيرة مكانتش أحسن حاجة بينا، وإن حصلت حاجات كتير زعلتك بسببي.

وعايزك تعرفي إني فعلًا فكرت في كل حاجة حصلت، وبدأت أدرك أخطائي والحاجات اللي كان المفروض أتصرف فيها بشكل مختلف.

أنا مش بقول الكلام ده لمجرد إني أصالحك، أنا فعلًا ندمان على أي لحظة كنت سبب في زعلك أو وجع قلبك فيها.

إنتِ غالية عندي أكتر ما تتخيلي، وبحبك بجد، ومش عايز أخسر وجودك في حياتي، ولا أستغنى عن ضحكتك ولا عن تفاصيلك الصغيرة.

أنا مش بطلب منك تنسي أي حاجة حصلت، بس أتمنى تديني فرصة أثبتلك إنّي اتعلمت من أخطائي، وإن كلامي المرة دي يكون وراه أفعال.

حقك عليا يا منوش، ويا أجمل مشمش في الدنيا ❤️`,
    question: {
      kicker: "طب يا مشمش...",
      title: "تسامحيني؟ 🥺",
      english: "Do you forgive me?",
      arabic: "تقدري تسامحيني؟",
      yes: "أيوه ❤️",
      no: "لأ 😭",
    },
    noMessages: [
      "لا لا استني فكري تاني 😭",
      "طب عشان خاطري يا مشمش 🥺",
      "مش كده يا منوش قلبي الصغير 😭",
      "الزرار بيهرب من الحقيقة 😂",
      "طب آخر مرة فكري فيها ❤️",
      "أنا آسف والله 😭",
      "حتى الزرار مش عايزك تدوسي عليه 😂",
    ],
    success: {
      lineOne: "بجد؟ 🥹❤️",
      lineTwo: "أنا مش عارف أوصفلك قد إيه أنا مبسوط إنك ادتيني فرصة.",
      lineThree: "بحبك يا منة، يا منوش، يا مشمشتي ❤️",
    },
    final: {
      heading: "وعد مني ❤️",
      message: "مش هكتفي إني أقولك إني اتغيرت، هحاول كل يوم أثبتلك ده بأفعالي.\n\nإنتِ تستاهلي كل الحب والاهتمام والراحة في الدنيا.\n\nسامحيني يا أجمل حاجة في أيامي.",
      signoff: "بحبك يا مشمش ❤️",
      replay: "نعيش اللحظة دي تاني؟",
    },
  },
} as const;
