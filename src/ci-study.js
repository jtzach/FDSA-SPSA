(() => {
  'use strict';
  const questions = [
    {
      name: 'Read a 95% interval',
      prompt: 'You repeat the same random survey 1,000 times. What does 95% confidence mean when the method’s assumptions hold?',
      choices: ['95% of people have the same income', 'About 950 intervals cover the true mean', 'Exactly 950 samples have the true mean'],
      answer: 1, hint: 'Count how many intervals cross the line for the true mean.',
      why: 'Each survey gives a different interval. The population mean stays fixed. Over many surveys about 95% of the intervals cover it.'
    },
    {
      name: 'Pick a fair sample',
      prompt: 'You want to know how everyone in Munich travels. Which sample gives every resident a chance to take part?',
      choices: ['Random names from a complete resident list', 'The first 500 people at a bicycle rack', 'Only passengers on the morning train'],
      answer: 0, hint: 'Who is missing from each list?',
      why: 'Sampling randomly from all residents includes people who walk, drive or stay home. A larger survey at a bicycle rack still favors cyclists.'
    },
    {
      name: 'Standard error',
      prompt: 'Individual trip times have a standard deviation of 6 minutes. What is the standard error of the average of 36 independent trips?',
      unit: 'minutes', answer: 1, hint: 'Divide 6 by the square root of 36.',
      why: 'The trip times vary by about 6 minutes. The averages of 36 trips vary by about 6 ÷ √36 = 1 minute.'
    },
    {
      name: 'Sample averages',
      prompt: 'A few very high incomes stretch the income chart to the right. What usually happens to the chart of averages as each random sample grows?',
      choices: ['It looks more and more uneven', 'Every income becomes equal', 'It looks more bell-shaped and gets narrower'],
      answer: 2, hint: 'Think about what averaging does to unusually high values.',
      why: 'With independent draws and finite variance, the central limit theorem explains the bell shape. The standard error shrinks as 1/√n.'
    },
    {
      name: 'Confidence and width',
      prompt: 'Keep the same sample. What happens when you switch from 95% to 99% confidence?',
      choices: ['The interval gets wider', 'The interval gets narrower', 'The sample average changes'],
      answer: 0, hint: 'A wider net can catch the true mean more often.',
      why: 'The normal multiplier rises from about 1.96 to 2.58. The center stays put and both ends move farther out.'
    },
    {
      name: 'Normal curve',
      prompt: 'Trips follow a normal distribution with mean 20 minutes and SD 3. Roughly what share take less than 24 minutes?',
      choices: ['41%', '91%', '95%'], answer: 1, hint: 'Include the whole left half of the curve.',
      why: '24 is 1.33 standard deviations above 20. Add the 50% below the mean to about 41% between 20 and 24.'
    },
    {
      name: 'Small samples',
      prompt: 'You have 12 independent trips from a normal population. You estimate the SD from the trips. How many degrees of freedom does the one-sample t interval use?',
      unit: 'degrees of freedom', answer: 11, hint: 'Use n − 1.',
      why: 'Once you know the average and 11 trip times, the last time is fixed. That leaves 12 − 1 = 11 degrees of freedom.'
    },
    {
      name: 'Traffic lights',
      prompt: 'Trips averaged 22.6 minutes before the change and 21.2 after it. The standard error of the difference is 0.377. Which is the approximate 95% interval for minutes saved?',
      choices: ['−0.74 to 0.74', '1.02 to 1.78', '0.66 to 2.14'], answer: 2, hint: 'Center on 22.6 − 21.2 and add and subtract 1.96 × 0.377.',
      why: 'The estimated saving is 1.4 minutes. The margin is 0.74. The interval lies above zero, so the data support a reduction. Other changes could also explain it.'
    },
    {
      name: 'Bicycle ownership',
      prompt: '50 of 100 people own a bike. Using the normal approximation, what is the 95% margin of error in percentage points?',
      unit: 'percentage points', answer: 9.8, hint: 'Use 1.96 × √(0.5 × 0.5 ÷ 100), then multiply by 100.',
      why: 'The standard error is 5 percentage points. The margin is 1.96 × 5 = 9.8 points, giving a range from 40.2% to 59.8%.'
    },
    {
      name: 'Free public transport',
      prompt: '351 of 605 transit riders and 41 of 195 drivers support free transit. If the two groups have the same underlying support, what pooled percentage do we use in the test?',
      unit: 'percent', answer: 49, hint: 'Add the yes votes, then divide by all 800 people.',
      why: '392 of 800 answered yes, or 49%. We use this common proportion to test equality. The observed shares differ by about 37 percentage points.'
    },
    {
      name: 'Probe trips',
      prompt: 'You have 32 trips. The pilot SD is 2.11 minutes. Using z = 1.96, how many more trips do you need for a margin of 0.5 minutes?',
      unit: 'additional trips', answer: 37, hint: 'Round (1.96 × 2.11 ÷ 0.5)² up, then subtract 32.',
      why: 'The calculation gives 68.41 trips. Round up to 69 total. With 32 already recorded under the same conditions, you need 37 more.'
    },
    {
      name: 'Travel modes',
      prompt: '40% drive, 35% take the bus and 25% take the metro. Which share needs the largest sample for a 95% margin of ±2 percentage points per mode?',
      choices: ['Bus', 'Car', 'Metro'], answer: 1, hint: 'The proportion nearest 50% has the biggest p(1 − p).',
      why: 'For cars, 1.96² × 0.40 × 0.60 ÷ 0.02² = 2,304.96. Round up to 2,305 people. This gives each share its own 95% interval.'
    }
  ];
  function downloads(el) {
    const files = [
      ['Confidence intervals & sample size', 'confidence-intervals.pdf', '48 slides · Based on the lecture by Vishal Mahajan', 'confidence', 'Explore intervals'],
      ['Important Distributions I', 'distributions-I.pdf', 'Discrete random variables', 'https://jtzach.github.io/Probability-Lab/', 'Probability Lab'],
      ['Important Distributions II', 'distributions-II.pdf', 'Continuous random variables', 'https://jtzach.github.io/Probability-Lab/', 'Probability Lab'],
      ['FDSA & SPSA', 'lecture.pdf', 'Stochastic approximation · Based on slides by Qinglong Lu', 'notes', 'Method notes']
    ];
    const download = (file, title, type) => `<a class="btn" data-study-file="materials/${file}" href="${OptUI.asset('materials/'+file)}" download="${title} - Ioannis Tzachristas.${file.split('.').pop()}" aria-label="Download ${title} ${type}">↓ ${type}</a>`;
    el.innerHTML = `<h1>Lecture downloads</h1><p class="ci-credit">Ioannis Tzachristas · Technical University of Munich</p>
      <div class="ci-library">${files.map(([title,file,description,route,label]) => `<section class="panel">
        <div><h2>${title}</h2><p>${description}</p><a href="${route.startsWith('https')?route:'#'+route}">${label} →</a></div>
        <div class="controls">${download(file,title,'PDF')}${route==='notes'?download('lecture.pptx',title,'PowerPoint'):''}</div>
      </section>`).join('')}</div>`;
  }
  window.CIStudy = {questions, downloads};
})();
