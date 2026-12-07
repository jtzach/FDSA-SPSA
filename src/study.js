(() => {
  'use strict';

  const questions = [
    {
      name: 'Which way is downhill?',
      prompt: 'One step left gives a loss of 3. One step right gives a loss of 7. Which way do these readings suggest moving?',
      choices: ['Left', 'Right', 'Stay still'],
      answer: 0,
      hint: 'Look for the smaller loss.',
      why: 'Lower loss is better. The left reading is smaller, so this pair suggests a step to the left.'
    },
    {
      name: 'Count the FDSA runs',
      prompt: 'There are 6 knobs. FDSA tries each knob once higher and once lower. How many model runs does that take?',
      unit: 'model runs',
      answer: 12,
      hint: 'Each knob gets its own pair of runs.',
      why: 'Two runs per knob times six knobs gives 12 runs. This counts only the readings used to estimate the slopes.'
    },
    {
      name: 'Choose the SPSA pair',
      prompt: 'For its first test, SPSA turns the red knob up and the blue knob down. How does it make the opposite test from the same starting settings?',
      choices: ['Both knobs down', 'Red down and blue up', 'Only red down'],
      answer: 1,
      hint: 'Reverse the direction of each knob.',
      why: 'The first test uses the signs (+1, −1). The second uses (−1, +1). The same two model runs give a slope estimate for both knobs.'
    },
    {
      name: 'Read a slope',
      prompt: 'A knob set to 4 gives a loss of 5. At 6, the loss is 11. What is the estimated slope at the middle setting, 5?',
      unit: 'loss units per knob unit',
      answer: 3,
      hint: 'Divide the change in loss by the distance between the two settings.',
      why: 'The loss rises by 11 − 5 = 6 while the knob moves 6 − 4 = 2 units. The slope estimate is 6 ÷ 2 = 3.'
    },
    {
      name: 'Take a shorter step',
      prompt: 'Your two test readings are clear, but each move jumps past the low point. Which change makes the move shorter while keeping the tests in the same places?',
      choices: ['Increase the probe distance cₖ', 'Take fewer readings', 'Reduce the step size aₖ'],
      answer: 2,
      hint: 'One setting spaces the tests. The other sets the size of the move.',
      why: 'The update subtracts aₖ times the estimated slope. Cutting aₖ in half halves the proposed move for the same readings.'
    },
    {
      name: 'Handle noisy readings',
      prompt: 'Repeated runs at exactly the same setting give different losses. How can you get a steadier estimate of the average loss there?',
      choices: ['Use only the smallest reading', 'Average several independent runs', 'Always use the last reading'],
      answer: 1,
      hint: 'Use all the readings, including high and low ones.',
      why: 'Independent fluctuations partly cancel when averaged. Picking the lowest run would favor a lucky result.'
    },
    {
      name: 'Two routes, one bridge',
      prompt: 'Cars from two routes cross one bridge. Its counter reads 100 cars. What can this counter tell you about the two route flows?',
      choices: ['The two flows add to 100', 'Each route sent 50 cars', 'The first route sent more cars'],
      answer: 0,
      hint: 'Imagine splits of 50 + 50 and 80 + 20.',
      why: 'Both splits give the same total at the bridge. A route-specific count or historical demand estimate can help distinguish plausible splits.'
    },
    {
      name: 'Compare fairly',
      prompt: 'Both methods start at the same settings. You can afford 120 model runs per method. Which comparison fits that budget?',
      choices: ['Stop both after 120 updates', 'Compare only the luckiest run', 'Give each 120 model runs and compare their final losses on fresh runs'],
      answer: 2,
      hint: 'An update can cost a different number of model runs for each method.',
      why: 'Give each method the same search budget. Then use the same additional evaluation protocol on fresh runs for both final settings, so a lucky reading does not choose the winner.'
    }
  ];

  function quiz(questions, intervals) {
    const attempts = questions.map(() => ({ value: '', status: '', explanation: false }));
    let current = 0;
    return function practice(el) {
    const listeners = new AbortController();
    const { signal } = listeners;
    el.innerHTML = `
      <section class="study-page study-practice">
        <header class="study-heading"><h1>${intervals ? 'Confidence interval exercises' : 'Optimization questions'}</h1>
        <a class="ci-switch" href="${intervals?'#practice':'#exercises'}">${intervals?'Optimization questions':'Confidence interval exercises'} →</a></header>
        <div class="study-quiz panel">
          <div class="study-quiz-bar">
            <label for="study-question">Question</label>
            <select id="study-question" data-study-select>
              ${questions.map((q, i) => `<option value="${i}">${i + 1}. ${q.name}</option>`).join('')}
            </select>
            <span class="study-score" data-study-score></span>
          </div>
          <div class="study-question-body" data-study-body></div>
        </div>
      </section>`;
    const select = el.querySelector('[data-study-select]');
    const body = el.querySelector('[data-study-body]');
    const score = el.querySelector('[data-study-score]');

    function updateStatus() {
      const { status } = attempts[current];
      const q = questions[current];
      const feedback = body.querySelector('[data-study-feedback]');
      feedback.textContent = status === 'correct' ? 'Correct.' :
        status === 'retry' ? 'Try again. ' + q.hint :
        status === 'empty' ? (q.choices ? 'Choose an answer first.' : 'Enter a number first.') : '';
      feedback.dataset.state = status;
      const solved = attempts.filter(item => item.status === 'correct').length;
      score.textContent = `${solved} of ${questions.length} solved`;
    }

    function showQuestion(index, focus) {
      current = index;
      select.value = String(index);
      const q = questions[index];
      const attempt = attempts[index];
      const fields = q.choices
        ? `<div class="study-choices" role="radiogroup" aria-labelledby="study-prompt">
            ${q.choices.map((choice, i) => `<label class="study-choice"><input type="radio" name="study-answer" value="${i}"><span>${choice}</span></label>`).join('')}
          </div>`
        : `<label class="study-number">
             <span>Answer in ${q.unit}</span>
             <input name="study-answer" type="number" step="any" inputmode="decimal" autocomplete="off" aria-describedby="study-prompt">
           </label>`;
      body.innerHTML = `
        <form data-study-form novalidate>
          <h2 tabindex="-1" id="study-prompt">${q.prompt}</h2>
          ${fields}
          <div class="study-check-row"><button type="submit" class="btn primary">Check answer</button>
            <span data-study-feedback aria-live="polite"></span></div>
        </form>
        <details class="study-explain"><summary>Show explanation</summary><p>${q.why}</p></details>
        <nav class="study-pagination" aria-label="Practice questions">
          <button type="button" class="btn" data-study-prev ${index === 0 ? 'disabled' : ''}>Previous</button>
          <button type="button" class="btn" data-study-next>${index + 1 === questions.length ? 'First question' : 'Next question'}</button>
        </nav>`;
      const inputs = body.querySelectorAll('input');
      if (q.choices) inputs.forEach(input => { input.checked = input.value === attempt.value; });
      else inputs[0].value = attempt.value;
      body.querySelector('details').open = attempt.explanation;
      updateStatus();
      if (focus) body.querySelector('h2').focus({ preventScroll: true });
    }

    select.addEventListener('change', () => showQuestion(Number(select.value), true), { signal });
    body.addEventListener('input', event => {
      if (event.target.name !== 'study-answer') return;
      const attempt = attempts[current];
      attempt.value = event.target.value;
      attempt.status = '';
      updateStatus();
    }, { signal });
    body.addEventListener('submit', event => {
      event.preventDefault();
      const candidate = new FormData(event.target).get('study-answer');
      const attempt = attempts[current];
      attempt.value = candidate === null ? '' : String(candidate).trim();
      attempt.status = !attempt.value ? 'empty' :
        Number(attempt.value) === questions[current].answer ? 'correct' : 'retry';
      updateStatus();
    }, { signal });
    body.addEventListener('click', event => {
      if (event.target.closest('[data-study-next]')) showQuestion((current + 1) % questions.length, true);
      if (event.target.closest('[data-study-prev]') && current > 0) showQuestion(current - 1, true);
    }, { signal });
    body.addEventListener('toggle', event => {
      if (body.contains(event.target) && event.target.matches('details')) {
        attempts[current].explanation = event.target.open;
      }
    }, { capture: true, signal });
    showQuestion(current, false);
    return () => listeners.abort();
    };
  }
  const practice = quiz(questions, false);
  const exercises = quiz(CIStudy.questions, true);

  const topics = [
    {
      title: 'Calibration', gist: 'Turn the model’s knobs until its traffic counts fit the observed counts.',
      text: 'An origin–destination flow counts trips from one place to another. Different sets of trips can produce the same count on a shared road. A historical estimate can help choose among those possibilities.',
      math: 'L(x) = count error + w × distance from historical demand',
      note: 'For example, use squared differences for both terms. The weight w ≥ 0 sets how strongly the historical estimate influences the fit. Trip counts must stay nonnegative.'
    },
    {
      title: 'Loss and downhill steps', gist: 'A smaller loss means a closer fit. A noisy model can give a different reading each time.',
      text: 'Write θ for the settings and L(θ) for the mean loss. One run gives a noisy reading y(θ). The gradient collects the slopes for all the knobs. Subtracting a scaled estimate of the gradient proposes a downhill step.',
      math: 'y(θ) = L(θ) + ε  ·  θ<sub>k+1</sub> = θ<sub>k</sub> − a<sub>k</sub> ĝ<sub>k</sub>',
      note: 'Here the noise ε has mean zero at each setting, although its spread can vary. A single measured step can go uphill.'
    },
    {
      title: 'FDSA', gist: 'Test one knob higher and lower while holding the others still.',
      text: 'Finite Difference Stochastic Approximation (FDSA) estimates a separate slope for each knob. At the current settings θ, take two loss readings a distance cₖ to either side along knob i.',
      math: 'ĝ<sub>k,i</sub> = [y(θ + c<sub>k</sub>e<sub>i</sub>) − y(θ − c<sub>k</sub>e<sub>i</sub>)] / (2c<sub>k</sub>)',
      note: 'The vector eᵢ moves only knob i. With p knobs, the two-sided estimate costs 2p model runs. Measuring the center to track progress costs one extra run when done separately.'
    },
    {
      title: 'SPSA', gist: 'Flip a coin for each knob, then test the whole pattern and its opposite.',
      text: 'Simultaneous Perturbation Stochastic Approximation (SPSA) draws a fresh random sign Δᵢ for each knob at each update. Each sign is independently +1 or −1 with equal chance. Test θ + cₖΔ and θ − cₖΔ once each.',
      math: 'ĝ<sub>k,i</sub> = [y(θ + c<sub>k</sub>Δ) − y(θ − c<sub>k</sub>Δ)] / (2c<sub>k</sub>Δ<sub>i</sub>)',
      note: 'Every component uses the same two loss readings and its own sign. A single estimate mixes the knobs’ effects. Across fresh directions, the unwanted cross-effects cancel on average to first order.'
    },
    {
      title: 'Probe distance and step size', gist: 'One setting controls where to look. The other controls how far to move.',
      text: 'The probe distance cₖ sets the gap from the center to each test along a changed knob. The gain aₖ scales the move after the tests. Very close readings can be hard to distinguish through noise. An overly large move can jump over a low point.',
      math: 'a<sub>k</sub> = a / (k + 1 + A)<sup>α</sup>  ·  c<sub>k</sub> = c / (k + 1)<sup>γ</sup>',
      note: 'Count updates from k = 0. Choose a, c, α and γ positive and A ≥ 0. The sequences start at finite values and shrink. The lecture gives α = 0.602 and γ = 0.101 as starting choices. Tune a, c and A to the problem.'
    },
    {
      title: 'Limits, scales and repeats', gist: 'Keep settings possible and average independent repeats for a steadier estimate.',
      text: 'Put very different knobs on comparable scales before choosing a common probe distance. For a constrained update, project the proposed move into the allowed region. Near a limit, keep the test settings feasible too. A one-sided difference needs its own formula.',
      math: 'θ<sub>k+1</sub> = Π<sub>C</sub>(θ<sub>k</sub> − a<sub>k</sub> ĝ<sub>k</sub>)',
      note: 'The projection Π chooses the closest feasible setting in a closed convex region C. Averaging r independent slope estimates with equal variance divides their variance by r. Any systematic finite-difference bias remains. Each repeat costs another set of runs.'
    },
    {
      title: 'Choosing a method', gist: 'Compare the fit you can reach with the model runs you can afford.',
      text: 'With few knobs, FDSA gives a separate pair of readings for each. Adding one knob adds two calls per gradient estimate. With many knobs and expensive runs, SPSA still uses one pair, but its noisier directions can require more updates. When an exact gradient is available cheaply, use it.',
      math: 'Runs per gradient estimate  ·  FDSA = 2p  ·  SPSA = 2',
      note: 'A hybrid could begin with SPSA across many knobs, then refine a smaller set with FDSA. Compare methods from the same starting point and track calls, elapsed time and final fit across several runs.'
    },
    {
      title: 'Stopping and checking', gist: 'Choose when to stop, then test the settings on data kept aside.',
      text: 'Set a run budget or a target error before you begin. With noisy readings, look for little improvement over several averaged checks. A small step can also happen because the gain has shrunk.',
      math: '',
      note: 'Use fresh simulation runs to judge the final mean loss. For a traffic model, also check counts from a day or detector that was kept out of calibration. This tests how well the fitted settings carry over.'
    }
  ];

  function notes(el) {
    el.innerHTML = `
      <section class="study-page study-notes">
        <header class="study-heading"><h1>Method notes</h1><a class="ci-switch" href="#downloads">All lecture downloads →</a></header>
        <div class="study-note-list">
          ${topics.map(topic => `
            <details class="study-topic">
              <summary><span class="study-note-title">${topic.title}</span><span class="study-note-gist">${topic.gist}</span></summary>
              <div class="study-note-content">
                <p>${topic.text}</p>
                ${topic.math ? `<div class="study-equation">${topic.math}</div>` : ''}
                <p>${topic.note}</p>
              </div>
            </details>`).join('')}
        </div>
        <section class="study-sources">
          <h2>Lecture slides</h2>
          <p><cite>Stochastic Approximation (FDSA, SPSA)</cite> by Ioannis Tzachristas, Chair of Transportation Systems Engineering, Technical University of Munich, based on the presentation slides of Qinglong Lu.</p>
          <div class="study-source-links">
            <a class="btn" data-study-file="materials/lecture.pdf">Open PDF</a>
            <a class="btn" data-study-file="materials/lecture.pptx">Download PowerPoint</a>
          </div>
          <details class="study-reading"><summary>Further reading from the lecture</summary><ul>
            <li>J. C. Spall (1998). “Implementation of the Simultaneous Perturbation Algorithm for Stochastic Optimization.” <cite>IEEE Transactions on Aerospace and Electronic Systems</cite>, 34(3), 817–823.</li>
            <li>J. C. Spall (2003). <cite>Introduction to Stochastic Search and Optimization.</cite></li>
            <li><a href="https://www.jhuapl.edu/SPSA/Pages/">SPSA overview by James C. Spall, Johns Hopkins Applied Physics Laboratory</a>.</li>
          </ul></details>
        </section>
      </section>`;
    el.querySelectorAll('[data-study-file]').forEach(link => {
      const path = link.dataset.studyFile;
      link.href = window.OptUI.asset(path);
    });
    return () => {};
  }

  window.StudyLab = { mount(el, id) { if (id === 'exercises') return exercises(el); return id === 'practice' ? practice(el) : notes(el); } };
})();
