
const images = {
    market: 'images/marketsquare.jpg',
    post: 'images/postoffice.jpg',
    harbor: 'images/harborcrescent.jpg',
    reboli: 'images/reboli.jpg',
    logo: 'images/logo.jpg'
};

const clues = [
    {
        place: 'Market Square',
        title: 'The First Trace',
        image: 'market',
        question: 'Four letters hang above a place where strangers gather ' +
            'and tables are set. Find the name beneath the glow ' +
            'of the village lights.',
        answers: ['luca'],
        hint: 'Look above the dark awning on the brick restaurant.',
        file: 'Dispatch Record',
        evidence: 'A sealed envelope was removed from the village archive ' +
            'without following the normal reporting process.',
        fact: 'The village shopping center was completed in 1941 ' +
            'under the direction of Ward Melville.'
    },
    {
        place: 'Stony Brook Post Office',
        title: 'The Silent Watcher',
        image: 'post',
        question: 'Every letter begins a journey beneath my watch. ' +
            'I have wings but never leave my perch. For decades, ' +
            'I have guarded the messages of this village. What am I?',
        answers: ['eagle', 'bald eagle', 'mechanical eagle'],
        hint: 'Look above the entrance to the building where mail is sent.',
        file: 'Intercepted Memorandum',
        evidence: 'An investigation was ordered closed even though ' +
            'its evidence was never reviewed.',
        fact: 'The mechanical eagle has been a village landmark since 1941.'
    },
    {
        place: 'Harbor Crescent',
        title: 'The Words They Left Behind',
        image: 'harbor',
        question: 'I once led a divided nation. Though my voice has long ' +
            'fallen silent, my words remain along a quiet village walkway. ' +
            'Find my name.',
        answers: ['lincoln', 'abraham lincoln', 'a lincoln', 'a. lincoln'],
        hint: 'Read the green receptacle. The words are credited ' +
            'to the sixteenth president of the United States.',
        file: 'Witness Statement',
        evidence: 'Historical complaints were repeatedly removed from ' +
            'the archives under orders from senior officials.',
        fact: 'The village displays historical quotations throughout ' +
            'its public spaces.'
    },
    {
        place: 'Reboli Center',
        title: 'The Forgotten Vault',
        image: 'reboli',
        question: 'I once guarded fortunes behind locked doors. ' +
            'Today, I protect creations worth more than currency. ' +
            'What was I before art filled my walls?',
        answers: ['bank', 'bank of suffolk county'],
        hint: 'Before the gallery opened, people came here to deposit money.',
        file: 'Sealed Ledger',
        evidence: 'Financial records connect the mayor and police chief ' +
            'to payments made to conceal investigations.',
        fact: 'The Reboli Center occupies a former bank built in 1911.'
    }
];

const screen = document.getElementById('screen');
const nav = document.getElementById('nav');
const clock = document.getElementById('clock');
const statusLabel = document.getElementById('status');

const duration = 8 * 60;

let stage = 'menu';
let tab = 'clue';
let current = 0;
let solved = [];
let hints = [];
let remaining = duration;
let deadline = null;
let revealed = false;
let feedback = '';

function button(text, action, cls = 'primary') {
    return `<button class="${cls}" data-action="${action}">${text}</button>`;
}

function photo(key, caption) {
    return `
        <img class="hero" src="${images[key]}" alt="${caption}">
        <div class="photo-caption">${caption}</div>
    `;
}

function speech(person, message) {
    return `
        <div class="dialogue">
            <strong>${person}</strong>
            <p>${message}</p>
        </div>
    `;
}

function card(title, text) {
    return `
        <div class="card">
            <h3>${title}</h3>
            <p>${text}</p>
        </div>
    `;
}

function normalize(text) {
    return text.toLowerCase().trim()
        .replace(/[.!?]/g, '')
        .replace(/^(a|an|the)\s+/, '')
        .replace(/\s+/g, ' ');
}

function formatTime(seconds) {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');

    return `${m}:${s}`;
}

function tick() {
    if (deadline !== null) {
        remaining = Math.max(
            0,
            Math.ceil((deadline - Date.now()) / 1000)
        );

        if (remaining === 0) {
            deadline = null;
            stage = 'timeout';
            render();
        }
    }

    const minutes = 133 + Math.floor(
        (duration - remaining) / duration * 227
    );

    const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
    const mins = String(minutes % 60).padStart(2, '0');

    clock.textContent = `${hours}:${mins} AM`;

    const timer = document.getElementById('timer');

    if (timer) {
        timer.textContent = formatTime(remaining);
    }
}

function progress() {
    const bars = clues.map((clue, i) => {
        const cls = solved.includes(i) ? 'done' :
            i === current ? 'active' : '';

        return `<div class="${cls}"></div>`;
    }).join('');

    return `
        <div class="meta">
            <span>EVIDENCE ${solved.length}/4</span>

            <span class="timer">
                SHIFT ENDS IN
                <span id="timer">${formatTime(remaining)}</span>
            </span>
        </div>

        <div class="progress">${bars}</div>
    `;
}

function renderMenu() {
    return `
        <div class="intro">
            <div class="eyebrow">A NIGHT SHIFT MYSTERY</div>

            <img class="logo" src="${images.logo}" alt="Game logo">

            <h1>Shadows of<br>Stony Brook</h1>

            <p class="muted">
                Not every secret is meant to stay buried.
            </p>

            <span class="tag">LONG ISLAND · CHAPTER 01</span>

            ${card('Case 001',
                'An ordinary night shift takes an unexpected turn.')}

            <p class="small muted">
                8 minutes · 4 clues · 1 hint per clue
            </p>

            ${button('Begin Night Shift', 'start')}

            <p class="small muted">
                All criminal events and characters are fictional.
                Vehicle and telephone interactions are simulated.
            </p>
        </div>
    `;
}

function renderPrologue() {
    return `
        <div class="eyebrow">02:13 AM · NIGHT SHIFT</div>

        <h2>An ordinary night?</h2>

        ${card('Breaking News',
            'The chief has informed the department of the disappearance ' +
            'of the mayor’s daughter, who is suspected to have been kidnapped. ' +
            'He warns overnight patrol officers to watch for suspicious ' +
            'activity that may be connected to her disappearance.')}

        <p>
            During your break, you stand beside your patrol car drinking
            coffee. The streets are empty. Suddenly, a nearby payphone
            begins ringing.
        </p>

        <div class="call-icon ring">☎</div>

        <p class="center muted">Nobody else is around.</p>

        ${button('Answer Payphone', 'answerCall')}
    `;
}

function renderCall() {
    return `
        <div class="eyebrow">PAYPHONE · CONNECTED</div>

        <h2>Unknown Caller</h2>

        ${speech('UNKNOWN', 'Hello there.')}

        ${speech('OFFICER', 'Who is this?')}

        ${speech('UNKNOWN',
            'That does not matter, Officer Hector Garza. ' +
            'Go to Stony Brook Village Center. ' +
            'There is an unlocked car in front of the shops. ' +
            'You will find a cellphone inside.')}

        ${speech('OFFICER',
            'Are you the psycho who kidnapped the mayor’s daughter?')}

        ${speech('UNKNOWN',
            'Officer, there are a lot of psychos around you. ' +
            'Once you uncover all these lies and secrets, I’ll be the last ' +
            'person you think about. You have no idea.')}

        ${speech('OFFICER',
            'What lies? What secrets? What are you—')}

        ${speech('UNKNOWN',
            'Stony Brook Village Center. Follow the clues. ' +
            'Call me if you get stuck. You get one hint call per clue. ' +
            'Use them wisely. Call me with your findings before six.')}

        ${speech('UNKNOWN',
            'And officer... tell no one in your department.')}

        <p><i>Phone call ends.</i></p>

        ${button('Drive to the Village', 'travel')}
    `;
}

function renderArrival() {
    return `
        <div class="eyebrow">ARRIVAL · MARKET SQUARE</div>

        <h2>The Cellphone</h2>

        ${photo('market', 'Market Square')}

        <p>
            You locate the designated vehicle. The doors are unlocked.
            A cellphone rests on the passenger seat.
        </p>

        ${card('Unread Message',
            'Follow the clues. Do not skip ahead.')}

        ${button('Retrieve Cellphone', 'retrieve')}

        <p class="small muted">
            Simulated action — never enter a real vehicle.
        </p>
    `;
}

function renderClue() {
    const c = clues[current];

    const caption = solved.includes(current)
        ? c.place
        : 'Field Photograph';

    const heading = `
        <div class="eyebrow">CLUE ${current + 1} · UNKNOWN</div>

        <h2>${c.title}</h2>

        ${photo(c.image, caption)}
    `;

    if (solved.includes(current)) {
        return heading + `
            ${card('File Decrypted — ' + c.file, c.evidence)}

            ${card('Historical Information', c.fact)}

            ${button(
                current === 3 ? 'Connect the Evidence' : 'Next Clue',
                'next'
            )}
        `;
    }

    return heading + `
        ${card('Message From Unknown', c.question)}

        <form id="answerForm">
            <label for="answer">Enter your answer</label>

            <input id="answer" name="answer"
                autocomplete="off" required>

            <button class="primary" type="submit">
                Decrypt Evidence
            </button>
        </form>

        <p class="feedback">${feedback}</p>

        ${button('Call Informant', 'phoneTab', 'secondary')}
    `;
}

function renderEvidence() {
    const files = clues.map((c, i) => {
        if (!solved.includes(i)) {
            return card(`File ${i + 1}`, 'LOCKED');
        }

        return card(c.file, c.evidence) + `
            <details>
                <summary>Historical Information</summary>
                <p>${c.fact}</p>
            </details>
        `;
    }).join('');

    return `
        <div class="eyebrow">CASE FILES · FICTIONAL EVIDENCE</div>

        <h2>Collected Evidence</h2>

        ${files}

        ${button('Return to Investigation', 'backClue')}
    `;
}

function renderPhone() {
    const contact = `
        <div class="eyebrow">CONTACTS · 1 ENTRY</div>

        <h2>Phone</h2>

        <div class="card contact">
            <div class="avatar">?</div>

            <div>
                <h3>Unknown</h3>
                <p class="muted">No Caller ID</p>
            </div>
        </div>
    `;

    if (stage === 'synthesis') {
        return contact + (revealed
            ? button('Report Findings', 'finalCall')
            : '<p>Complete your final analysis before calling.</p>');
    }

    if (solved.includes(current)) {
        return contact + '<p>This clue has already been solved.</p>';
    }

    if (hints.includes(current)) {
        return contact + card('Recorded Call', clues[current].hint) +
            '<p class="muted">Hint already used for this clue.</p>';
    }

    return contact + `
        <p>One hint is available for this clue.</p>

        ${button('☎ Call for Hint', 'hint')}
    `;
}

function renderSynthesis() {
    if (revealed) {
        return `
            <div class="eyebrow">CLASSIFIED · FICTIONAL</div>

            <h2>The Department Is Compromised.</h2>

            <p>
                The mayor and senior police officials have concealed
                historical records and suppressed investigations
                for generations. They work with organized crime.
            </p>

            <p>
                The mayor's daughter is not part of the conspiracy.
                Her disappearance remains a separate investigation.

                The informant needed someone outside the corrupt leadership.
            </p>

            ${button('Report Your Discovery', 'finalCall')}
        `;
    }

    return `
        <div class="eyebrow">FINAL ANALYSIS</div>

        <h2>Connect the Evidence</h2>

        <p>What do the four recovered files reveal?</p>

        ${button(
            'The mayor’s daughter is responsible.',
            'wrong', 'choice'
        )}

        ${button(
            'The mayor and police leadership are corrupt.',
            'correct', 'choice'
        )}

        ${button(
            'The missing records were an accident.',
            'wrong', 'choice'
        )}

        <p class="feedback">${feedback}</p>
    `;
}

function renderFinalCall() {
    return `
        <div class="eyebrow">OUTGOING CALL · UNKNOWN</div>

        <h2>The Final Call</h2>

        ${speech('OFFICER',
            'The mayor. The chief. They are all involved.')}

        ${speech('UNKNOWN',
            'Now you understand why I couldn’t trust your department.')}

        ${speech('OFFICER',
            'What about the mayor’s daughter?')}

        ${speech('UNKNOWN',
            'She is not part of this. Her disappearance is a separate case. ' +
            'Her father’s dealings with the wrong people ' +
            'may have put her in danger.')}

        ${speech('OFFICER',
            'Why did you choose me?')}

        ${speech('UNKNOWN',
            'Because you are one of the few who has not been bought.')}

        ${speech('UNKNOWN',
            'Stony Brook was only the beginning. Check your messages.')}

        ${button('Read Incoming Message', 'ending')}
    `;
}

function renderEnding() {
    return `
        <div class="ending center">
            <div class="eyebrow">CASE 001 · COMPLETE</div>

            <h1>The Truth Is Only the Beginning.</h1>

            ${card('Next Location',
                'Setauket Village Green, Long Island')}

            <p>Evidence collected: 4/4</p>

            <p>Hints used: ${hints.length}/4</p>

            <span class="tag">TO BE CONTINUED</span>

            ${button('Play Again', 'reset')}
        </div>
    `;
}

function renderTimeout() {
    return `
        <div class="ending center">
            <h1>Time Ran Out.</h1>

            <p>
                You failed to report your findings before six.
            </p>

            <p>Evidence collected: ${solved.length}/4</p>

            ${button('Restart Investigation', 'reset')}
        </div>
    `;
}

function renderDevice() {
    if (tab === 'evidence') {
        return progress() + renderEvidence();
    }

    if (tab === 'phone') {
        return progress() + renderPhone();
    }

    return progress() + (
        stage === 'synthesis' ? renderSynthesis() : renderClue()
    );
}

function render() {
    const active = stage === 'device' || stage === 'synthesis';

    const pages = {
        menu: renderMenu,
        prologue: renderPrologue,
        call: renderCall,
        arrival: renderArrival,
        device: renderDevice,
        synthesis: renderDevice,
        finalCall: renderFinalCall,
        ending: renderEnding,
        timeout: renderTimeout
    };

    nav.hidden = !active;

    statusLabel.textContent = active
        ? 'UNKNOWN DEVICE'
        : 'CASE FILE 001';

    nav.querySelectorAll('button').forEach(b => {
        b.classList.toggle('current', b.dataset.tab === tab);
    });

    screen.innerHTML = pages[stage]();

    tick();
}

function reset() {
    stage = 'menu';
    tab = 'clue';
    current = 0;
    solved = [];
    hints = [];
    remaining = duration;
    deadline = null;
    revealed = false;
    feedback = '';

    render();
}

function action(name) {
    feedback = '';

    switch (name) {
        case 'start':
            stage = 'prologue';
            break;

        case 'answerCall':
            stage = 'call';
            break;

        case 'travel':
            stage = 'arrival';
            break;

        case 'retrieve':
            stage = 'device';
            deadline = Date.now() + duration * 1000;
            break;

        case 'phoneTab':
            tab = 'phone';
            break;

        case 'backClue':
            tab = 'clue';
            break;

        case 'hint':
            if (!hints.includes(current) && !solved.includes(current)) {
                hints.push(current);
            }
            break;

        case 'next':
            if (!solved.includes(current)) {
                return;
            }

            if (current === 3) {
                stage = 'synthesis';
            } else {
                current++;
            }

            tab = 'clue';
            break;

        case 'correct':
            revealed = true;
            break;

        case 'wrong':
            feedback = 'Incorrect conclusion. Review the evidence.';
            break;

        case 'finalCall':
            if (!revealed || remaining <= 0 || Date.now() >= deadline) {
                return;
            }

            deadline = null;
            stage = 'finalCall';
            break;

        case 'ending':
            stage = 'ending';
            break;

        case 'reset':
            reset();
            return;
    }

    render();
    window.scrollTo(0, 0);
}

screen.addEventListener('click', event => {
    const b = event.target.closest('[data-action]');

    if (b && !b.disabled) {
        action(b.dataset.action);
    }
});

screen.addEventListener('submit', event => {
    if (event.target.id !== 'answerForm') {
        return;
    }

    event.preventDefault();

    if (stage !== 'device' || solved.includes(current)) {
        return;
    }

    const answer = normalize(document.getElementById('answer').value);

    const correct = clues[current].answers
        .map(normalize)
        .includes(answer);

    if (correct) {
        solved.push(current);
        feedback = '';
        render();
    } else {
        document.querySelector('.feedback').textContent =
            'Incorrect. Look again or call the informant.';
    }
});

nav.addEventListener('click', event => {
    const b = event.target.closest('[data-tab]');

    if (!b) {
        return;
    }

    tab = b.dataset.tab;
    feedback = '';

    render();
});

document.getElementById('restart').addEventListener('click', () => {
    if (confirm('Restart the investigation?')) {
        reset();
    }
});

setInterval(tick, 250);

render();
