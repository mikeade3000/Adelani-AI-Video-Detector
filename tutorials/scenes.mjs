/* Narration and on-screen actions for the three SQL Quest video tutorials.
 * "say" is spoken by the narrator. Acronyms are spelled with spaces (S Q L, X P) so they are read as letters.
 * "act" drives the real application while the narration plays. */

const chip = (h, label) => h.page.locator('.chip').filter({ hasText: new RegExp('^' + label.replace(/[()]/g, '\\$&') + '$') });

export const TUTORIALS = {
  /* ─────────────────────────────── STUDENTS ─────────────────────────────── */
  student: {
    title: 'SQL Quest — Student Tutorial',
    scenes: [
      { say: 'Hello, and welcome to S Q L Quest, the game that teaches you databases by playing. In this tutorial, you will learn how to create your student account, join your class, read lessons, solve S Q L challenges, earn X P and badges, fight boss battles, and work with your classmates. Let\'s get started.',
        act: (h) => h.card('Student Tutorial', 'Learn databases by playing', 'SQL Quest') },
      { say: 'Open the S Q L Quest web address your teacher gave you. This is the login page. If you are new, click Create a student account.',
        act: async (h) => { await h.go('#/login'); await h.point('.card'); await h.click('a[href="#/register"]'); } },
      { say: 'Type your display name. This is the name your classmates will see. Then choose a username, and a password of at least six characters. Keep your password private.',
        act: async (h) => { await h.type('#dn', 'Tolu Adebayo'); await h.type('#u', 'tolu'); await h.type('#p', 'Tolu-pass-1', { delay: 70 }); } },
      { say: 'If your teacher gave you a class join code, type it here. Joining a class lets you see your teacher\'s assignments and your class leaderboard. Then click Create account.',
        act: async (h) => { await h.type('#code', 'DBQ-201', { delay: 90 }); await h.click('#auth-form button.primary', { after: 1500 }); } },
      { say: 'This is your home page, your dashboard. Up next shows the lesson or challenge waiting for you. Below it are your total X P, your daily streak, your badges, and your rank in your class.',
        act: async (h) => { await h.point('.hero .next-card'); await h.point('.grid.g4 .card:nth-child(1)'); await h.point('.grid.g4 .card:nth-child(2)'); await h.point('.grid.g4 .card:nth-child(4)'); } },
      { say: 'Further down, you can see your five worlds and how far you have gone in each, the assignments your teacher has set with their due dates, and your class leaderboard.',
        act: async (h) => { await h.scroll('.split', 'start'); await h.point('.split .card'); await h.point('.split > .grid:last-child .card'); await h.top(); } },
      { say: 'Click Worlds to open the world map. There are five worlds, from Data Village to Vault Summit. Each world has three levels, and each level has a short lesson and two challenges. A lock means you must finish the earlier level first. At the end of every world waits a boss battle.',
        act: async (h) => { await h.click('nav a[href="#/map"]', { after: 1200 }); await h.point('.world-card'); await h.point('.world-card .node.boss'); await h.scroll('.world-card:nth-child(3)', 'center'); await h.top(); } },
      { say: 'Let\'s open the first lesson. Lessons are short. Read the explanation, then click Run example to see a real query and its result.',
        act: async (h) => { await h.click('a.dot[href="#/lesson/w1l1"]', { after: 1200 }); await h.point('.lesson-body'); } },
      { say: 'The example runs instantly on a small practice database about a university, with tables for students, departments, courses and enrolments.',
        act: async (h) => { await h.click('[data-try="0"]', { after: 1500 }); await h.scroll('#try-0', 'center'); } },
      { say: 'At the bottom, Practise it lists the challenges for this level. Let\'s start the first one.',
        act: async (h) => { await h.scroll('a.list-item[href="#/play/w1l1c1"]', 'center'); await h.click('a.list-item[href="#/play/w1l1c1"]', { after: 1200 }); } },
      { say: 'This is a multiple choice question. It asks how many columns the students table has. Read carefully, choose your answer, then click Check answer.',
        act: async (h) => { await h.point('.prompt'); await h.click('.option[data-i="2"]'); await h.click('#submit', { after: 1400 }); } },
      { say: 'Correct! The reward window shows the X P you earned. You get bonus X P for answering quickly, and for getting it right the first time. Click Next challenge.',
        act: async (h) => { await h.point('.reward .breakdown'); await h.click('.reward a.btn.primary', { after: 1400 }); } },
      { say: 'This challenge asks you to write a real S Q L query. On the left are the question and the sandbox schema, which lists every table and column. A key marks a primary key, and a link marks a foreign key.',
        act: async (h) => { await h.point('.prompt'); await h.point('#schema details'); } },
      { say: 'Type your query in the editor. Click Run, or press Control and Enter, to see your result. Running a query is free. It never costs you a life, so you can experiment as much as you like.',
        act: async (h) => { await h.type('#sql', 'SELECT * FROM departments;', { delay: 70 }); await h.click('#run', { after: 1500 }); await h.point('#out'); } },
      { say: 'When you are happy, click Submit answer. The server checks your answer by comparing your result with the expected result. Well done! That is the routine for every challenge: read, try, run, and submit.',
        act: async (h) => { await h.click('#submit', { after: 2200 }); await h.point('.reward'); } },

      { say: 'Now I will switch to a student who has already progressed through all five worlds, so I can show you the rest of the game.',
        act: (h) => h.card('Going further', 'Mistakes, hints, drag and drop, boss battles, badges and teamwork', 'Part 2') },
      { say: 'Here is a harder challenge: return the three students with the highest G P A, best first. Watch what happens when I make a mistake.',
        act: async (h) => { await h.login('zainab', 'student123', true); await h.go('#/play/w2l3c1', 1400); await h.point('.prompt');
          await h.type('#sql', 'SELECT name, gpa FROM students ORDER BY gpa DESC;', { delay: 45 }); await h.click('#submit', { after: 1800 }); } },
      { say: 'The feedback explains what went wrong. Here it says there are too many rows, and asks whether I forgot LIMIT. Notice that one of my three hearts is now grey. Each wrong submission costs a life. If you lose all three, you can review the lesson and retry, but a retry earns only half the X P.',
        act: async (h) => { await h.point('#fb'); await h.point('#hearts', { hold: 1200 }); } },
      { say: 'If you are stuck, click Get a hint. Each hint costs a few X P, so use them wisely.',
        act: async (h) => { await h.click('#hint-btn', { after: 1300 }); await h.point('#hints'); } },
      { say: 'I add LIMIT 3 and submit again. Correct! This student had already finished this challenge, so it counts as practice and gives no new X P.',
        act: async (h) => { await h.type('#sql', 'SELECT name, gpa FROM students ORDER BY gpa DESC LIMIT 3;', { delay: 40 }); await h.click('#submit', { after: 1800 }); await h.point('.reward'); } },
      { say: 'Some challenges are drag and drop. Here, you build an E R diagram by placing each attribute in the right entity: Student, Course, or the Enrols relationship. On a computer, drag the items. On a phone, simply tap an item, then tap its box.',
        act: async (h) => { await h.go('#/play/w4l1c1', 1300);
          for (const [label, bin] of [['matric_no (PK)', 0], ['full_name', 0], ['email', 0], ['course_code (PK)', 1], ['title', 1], ['credits', 1], ['score', 2], ['enrolled_on', 2]]) {
            await h.click(chip(h, label), { after: 200, hold: 300 }); await h.click('.bin[data-bin="' + bin + '"] h4', { after: 250, hold: 300 }); } } },
      { say: 'When every item is placed, click Check answer. Items in the wrong box would be marked in red, so you can see exactly what to fix.',
        act: async (h) => { await h.click('#submit', { after: 1600 }); await h.point('.reward'); } },
      { say: 'When you finish every level in a world, its boss battle opens. A boss has four questions, a time limit, and three lives for the whole battle. There are no hints, so prepare well. Click Start battle.',
        act: async (h) => { await h.go('#/boss/w5', 1300); await h.point('.boss-hero .btn-row'); await h.click('#fight', { after: 1600 }); } },
      { say: 'The timer, the hearts and the question progress are at the top. The first question asks for a transaction, so I use BEGIN, two UPDATE statements, and COMMIT.',
        act: async (h) => { await h.point('#timer'); await h.type('#sql', 'BEGIN;\nUPDATE accounts SET balance = balance - 2500 WHERE id = 3;\nUPDATE accounts SET balance = balance + 2500 WHERE id = 1;\nCOMMIT;', { delay: 18 });
          await h.click('#submit', { after: 1800 }); } },
      { say: 'Next, I create an index to make searches on course I D faster. Then two quick questions about security and transactions.',
        act: async (h) => { await h.page.waitForSelector('#sql'); await h.type('#sql', 'CREATE INDEX idx_course ON enrollments(course_id);', { delay: 30 }); await h.click('#submit', { after: 1800 });
          await h.page.waitForSelector('.option'); await h.click('.option[data-i="1"]', { after: 300 }); await h.click('#submit', { after: 1600 });
          await h.page.waitForSelector('.option'); await h.click('.option[data-i="1"]', { after: 300 }); await h.click('#submit', { after: 2200 }); } },
      { say: 'Victory! Defeating a boss gives a big X P reward, with bonuses for the time and lives you have left, and it unlocks the next world. Here I also earned the Grand Master badge for defeating all five bosses.',
        act: async (h) => { await h.point('.reward .xp-total'); await h.point('.reward .new-badge'); } },
      { say: 'Open Badges to see every badge. Earned badges are shown in colour. Locked badges tell you what to do to earn them.',
        act: async (h) => { await h.go('#/badges', 1000); await h.point('.badge-card'); await h.point('.badge-card.locked'); } },
      { say: 'The Leaderboard ranks players by X P, in your class and across the whole school.',
        act: async (h) => { await h.click('nav a[href="#/leaderboard"]', { after: 1100 }); await h.point('.podium'); } },
      { say: 'In Peer review, you can share one of your solved queries, and review your classmates\' queries anonymously. Choose a star rating, write helpful feedback, and submit. You earn bonus X P for every review.',
        act: async (h) => { await h.click('nav a[href="#/review"]', { after: 1100 }); await h.point('.code-snip'); await h.click('[data-stars] button[data-n="5"]');
          await h.type('[data-rv] textarea', 'Clear and correct. Nice use of AND.', { delay: 30 }); await h.click('[data-rv] button.primary', { after: 1300 }); } },
      { say: 'If your teacher puts you in a team, open Team. Every member can write a draft and save it for the team, but only the team leader, marked with a crown, can submit the final answer. When the leader passes, everyone in the team earns the X P.',
        act: async (h) => { await h.click('nav a[href="#/team"]', { after: 1100 }); await h.point('.tag.xp'); await h.click('a[href="#/team/tm1"]', { after: 1300 });
          await h.type('#sql', 'SELECT s.name, d.name, s.gpa\nFROM students s JOIN departments d ON d.id = s.dept_id\nWHERE s.gpa > 3.3 ORDER BY s.gpa DESC;', { delay: 18 }); await h.click('#save-draft', { after: 1200 }); } },
      { say: 'Finally, click your avatar at the top right. From here you can open your profile to change your name, avatar and password, join a class, switch to dark mode, open Help, or log out.',
        act: async (h) => { await h.click('#menu-btn', { after: 900 }); await h.point('.dropdown'); await h.click('.dropdown a[href="#/profile"]', { after: 1200 }); await h.point('#pf'); } },
      { say: 'That\'s it! Remember: read the lesson, run your query as often as you like, and submit when you are sure. Practise a little every day to keep your streak alive. Good luck on your quest!',
        act: (h) => h.card('Good luck on your quest!', 'Read · Try · Run · Submit — and practise every day', 'SQL Quest') }
    ]
  },

  /* ─────────────────────────────── TEACHERS ─────────────────────────────── */
  teacher: {
    title: 'SQL Quest — Teacher Tutorial',
    scenes: [
      { say: 'Welcome to S Q L Quest for teachers. In this tutorial, you will learn how to create a class, share its join code, set assignments, form teams, read your class analytics, and write your own lessons and challenges.',
        act: (h) => h.card('Teacher Tutorial', 'Classes, assignments, analytics and your own content', 'SQL Quest') },
      { say: 'Teacher accounts are created by your administrator. Log in with the username and password you were given. You can change your password later, from your profile.',
        act: (h) => h.login('teacher', 'teacher123') },
      { say: 'Your dashboard shows every class you teach, with its join code, number of students, average X P, pass rate, and the most common mistake in that class.',
        act: async (h) => { await h.point('.grid.g4'); await h.point('.grid.g2 .card'); await h.point('.grid.g2 .card .tag.warn'); } },
      { say: 'To create a class, click New class, type a name, and click Save. S Q L Quest creates a unique join code for the class.',
        act: async (h) => { await h.click('#newc', { after: 800 }); await h.type('#pb-v', 'CSC 202, Evening class'); await h.click('#pb button.primary', { after: 1500 }); } },
      { say: 'Give this join code to your students. They type it when they create their account, or later on their home page. Copy puts the code on your clipboard, and New code replaces it if it has been shared too widely.',
        act: async (h) => { await h.point('.page-head code', { hold: 1200 }); await h.point('#copy'); await h.point('#regen'); } },
      { say: 'Let\'s open an existing class. The Students tab lists every student with their X P, level, progress, weak topics, and when they were last active. Remove takes a student out of the class without deleting their account.',
        act: async (h) => { await h.click('nav a[href="#/teach/classes"]', { after: 1100 }); await h.click('a.btn[href^="#/teach/class/"]', { after: 1300 }); await h.point('table'); await h.point('td .tag.warn'); } },
      { say: 'On the Assignments tab, choose a world, a due date, and a note for your students. Tick Unlock this world now if they should start it before beating the earlier bosses. Click Assign. Students see the assignment on their home page, and you can see how many have finished it.',
        act: async (h) => { await h.click('#ct button[data-tab="assign"]', { after: 900 }); await h.select('#af-w', 'w4'); await h.point('#af-d');
          await h.type('#af-n', 'Start the Design Citadel before the project week.', { delay: 25 }); await h.click('#af-u'); await h.click('#af button.primary', { after: 1300 }); } },
      { say: 'On the Teams tab, name the team and tick at least two students. The first student you tick becomes the team leader. Only the leader can submit team missions, and every member earns the X P. You can change the leader at any time.',
        act: async (h) => { await h.click('#ct button[data-tab="teams"]', { after: 900 }); await h.type('#tf-n', 'Join Masters', { delay: 50 });
          const boxes = h.page.locator('#tf input[type=checkbox]'); await h.click(boxes.nth(3), { after: 250 }); await h.click(boxes.nth(4), { after: 250 }); await h.click(boxes.nth(5), { after: 250 });
          await h.click('#tf button.primary', { after: 1300 }); } },
      { say: 'Analytics shows how your class is doing. The summary gives the number of students, the average X P, the overall pass rate, and the number of attempts.',
        act: async (h) => { await h.click('nav a[href="#/teach/analytics"]', { after: 1400 }); await h.point('.grid.g4'); } },
      { say: 'Most common errors groups every failed attempt by the mistake the auto grader found, such as a missing JOIN condition, or a missing WHERE filter. Re-teach the top one or two at the start of your next lesson.',
        act: async (h) => { await h.point(h.page.locator('.card', { hasText: 'Most common errors' })); } },
      { say: 'Pass rate by world shows where the class meets difficulty. Time per level shows which topics take the longest, and Weakest topics lists the topics with the lowest pass rates.',
        act: async (h) => { await h.point(h.page.locator('.card', { hasText: 'Pass rate by world' })); await h.point(h.page.locator('.card', { hasText: 'Average time to pass' })); await h.point(h.page.locator('.card', { hasText: 'Weakest topics' })); } },
      { say: 'At the bottom, Students who may need help lists the five students with the lowest pass rates, with their weak topics, so you can support them individually.',
        act: async (h) => { await h.point(h.page.locator('.card', { hasText: 'Students who may need help' })); } },
      { say: 'You can write your own challenges. Click Content, then New challenge. Choose the type of challenge, the level where it should appear, a title, and the question.',
        act: async (h) => { await h.top(); await h.click('nav a[href="#/teach/content"]', { after: 1000 }); await h.click('a[href="#/teach/content/new"]', { after: 1100 });
          await h.select('#f-type', 'fix'); await h.select('#f-level', 'w2l1'); await h.type('#f-title', 'Fix the Kano filter', { delay: 35 });
          await h.type('#f-prompt', 'This query should list the students from **Kano**, but it fails. Fix it.', { delay: 20 }); } },
      { say: 'For query challenges, you only write a correct model solution. The grader runs it to find the expected answer, and accepts any student query that returns the same result. Click Test solution to check it.',
        act: async (h) => { await h.type('#f-starter', 'SELECT name FROM students WHERE city = Kano;', { delay: 25 }); await h.type('#f-sol', "SELECT name FROM students WHERE city = 'Kano';", { delay: 25 });
          await h.click('#test', { after: 1400 }); await h.point('#test-out'); } },
      { say: 'Set the X P, the par time for the speed bonus, the topic for analytics, and any hints. Then click Save challenge. Students see it as an optional bonus challenge, so it never blocks their progress.',
        act: async (h) => { await h.point('#f-xp'); await h.point('#f-par'); await h.select('#f-topic', 'where'); await h.type('#f-hints', 'Text values need single quotes.', { delay: 25 });
          await h.click('#cf button.primary.lg', { after: 1400 }); await h.point('table'); } },
      { say: 'You can also write lessons. Choose the level, add a title and the lesson text, and use the live preview to check it. Bold text, code, bullet points and code blocks are all supported.',
        act: async (h) => { await h.go('#/teach/lesson/new', 1100); await h.select('#l-level', 'w2l2'); await h.type('#l-title', 'Using IN for lists', { delay: 35 });
          await h.type('#l-body', 'Use **IN** to match any value in a list:\n\n- Shorter than many ORs\n- Works with numbers too', { delay: 15 }); await h.point('#pv'); } },
      { say: 'Click Worlds to preview the whole game. Staff accounts have every world unlocked, so you can try any challenge or boss battle before your students do.',
        act: async (h) => { await h.click('#lf button.primary', { after: 900 }); await h.click('nav a[href="#/map"]', { after: 1200 }); await h.point('.world-card'); } },
      { say: 'If you need a reminder, open Help from the menu at the top right. Thank you, and enjoy teaching with S Q L Quest.',
        act: async (h) => { await h.click('#menu-btn', { after: 700 }); await h.click('.dropdown a[href="#/help"]', { after: 1200 }); await h.point('.lesson .card'); } },
      { say: 'Your students learn by playing, and you see exactly where they need help.',
        act: (h) => h.card('Happy teaching!', 'Create a class · Share the code · Follow the analytics', 'SQL Quest') }
    ]
  },

  /* ─────────────────────────────── ADMINISTRATORS ─────────────────────────────── */
  admin: {
    title: 'SQL Quest — Administrator Tutorial',
    scenes: [
      { say: 'Welcome to S Q L Quest for administrators. In this tutorial, you will learn how to secure your account, create teacher accounts, manage users and roles, control content and badges, configure the platform, and keep backups.',
        act: (h) => h.card('Administrator Tutorial', 'Users, roles, content, settings and backups', 'SQL Quest') },
      { say: 'Log in with the administrator account created when the platform was installed. The administrator is the highest role, with full control of the platform.',
        act: (h) => h.login('admin', 'admin123') },
      { say: 'Your first job is to change the password. Open the menu at the top right, choose Profile and settings, enter your current password and a new strong password, and click Update password.',
        act: async (h) => { await h.click('#menu-btn', { after: 700 }); await h.click('.dropdown a[href="#/profile"]', { after: 1100 });
          await h.type('#pw-o', 'admin123', { delay: 60 }); await h.type('#pw-n', 'Admin-Strong-2027', { delay: 60 }); await h.click('#pw button', { after: 1300 }); } },
      { say: 'The overview shows the number of students, teachers and classes, how many users were active today, quick links to every admin tool, and the latest activity.',
        act: async (h) => { await h.click('nav a[href="#/home"]', { after: 1100 }); await h.point('.grid.g4'); await h.point('.grid.g2 .card:last-child'); } },
      { say: 'Users lists every account on the platform. You can search by name or username, and filter by role.',
        act: async (h) => { await h.click('nav a[href="#/admin/users"]', { after: 1100 }); await h.type('#q', 'tunde', { delay: 80 }); await h.sleep(600); await h.type('#q', '', { after: 600 }); await h.select('#rf', 'teacher'); await h.select('#rf', ''); } },
      { say: 'To add a teacher, click Create user. Fill in their name, a username and a temporary password, choose the teacher role, and click Create. Give them their login details, and ask them to change the password when they first log in.',
        act: async (h) => { await h.click('#newu', { after: 800 }); await h.type('#nu-d', 'Mr. Bello', { delay: 40 }); await h.type('#nu-u', 'mbello', { delay: 50 });
          await h.type('#nu-p', 'Welcome-2027', { delay: 50 }); await h.select('#nu-r', 'teacher'); await h.click('#nu button.primary', { after: 1300 }); } },
      { say: 'To change someone\'s role, use the Role menu on their row. Reset password sets a new password and signs that user out everywhere. Disable stops an account from logging in while keeping all its data, and Enable turns it back on. Delete removes an account permanently, so export a backup first if you are unsure.',
        act: async (h) => { const row = h.page.locator('tr', { hasText: '@samuel' }); await h.point(row.locator('[data-role]')); await h.point(row.locator('[data-pw]'));
          await h.click(row.locator('[data-act]'), { after: 1100 }); await h.click(h.page.locator('tr', { hasText: '@samuel' }).locator('[data-act]'), { after: 1000 }); await h.point(h.page.locator('tr', { hasText: '@samuel' }).locator('[data-del]')); } },
      { say: 'Content lists every challenge in every world, including the ones teachers have written. Untick Visible to hide a challenge from students, and tick it again to publish it.',
        act: async (h) => { await h.top(); await h.click('nav a[href="#/admin/content"]', { after: 1100 }); await h.click('[data-vis="w1l1c1"]', { after: 900 }); await h.click('[data-vis="w1l1c1"]', { after: 900 }); } },
      { say: 'Badges lets you rename badges, change their icons and descriptions, and switch them on or off. Click New badge to create a milestone badge that is awarded automatically, for example when a student reaches one thousand X P.',
        act: async (h) => { await h.click('nav a[href="#/admin/badges"]', { after: 1100 }); await h.point('table'); await h.click('#addb', { after: 800 });
          await h.type('#nb-n', 'Thousand Club', { delay: 40 }); await h.type('#nb-d', 'Reach 1000 XP.', { delay: 40 }); await h.select('#nb-t', 'xp'); await h.type('#nb-v', '1000', { delay: 80 });
          await h.click('#nb button.primary', { after: 1200 }); } },
      { say: 'Settings controls the game rules: the number of lives, the hint cost, the speed and accuracy bonuses, the retry penalty, the X P for peer reviews, and the time allowed in boss battles.',
        act: async (h) => { await h.click('nav a[href="#/admin/settings"]', { after: 1100 }); await h.point('#s-lives'); await h.point('#s-hint'); await h.point('#s-speed'); await h.point('#s-boss'); } },
      { say: 'Safety and access sets the query time limit, the commands that are always blocked in the sandbox, whether students may sign up on their own, and whether demo accounts appear on the login page. On a real site, keep demo accounts switched off. Then click Save settings.',
        act: async (h) => { await h.point('#s-timeout'); await h.point('#s-blocked'); await h.point('#s-signup'); await h.click('#s-demo'); await h.click('#sf button.primary', { after: 1200 }); } },
      { say: 'At the bottom of Settings, Export backup downloads all of your data. Do this regularly, and keep the file somewhere safe, because it contains personal information. Import backup restores a backup file, and replaces everything on the platform.',
        act: async (h) => { await h.scroll('#exp', 'center'); await h.click('#exp', { after: 1200 }); await h.point(h.page.locator('label.btn', { hasText: 'Import backup' })); } },
      { say: 'Administrators can also use every teacher tool, and preview all worlds. For a quick reminder of these steps, open Help from the menu at the top right. Thank you for looking after S Q L Quest.',
        act: async (h) => { await h.top(); await h.click('#menu-btn', { after: 700 }); await h.click('.dropdown a[href="#/help"]', { after: 1200 }); await h.point('.lesson .card'); } },
      { say: 'Keep passwords strong, demo accounts off, and backups up to date.',
        act: (h) => h.card('Thank you!', 'Strong passwords · Demo accounts off · Regular backups', 'SQL Quest') }
    ]
  }
};
