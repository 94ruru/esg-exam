import fs from 'fs';

async function fetchQuestions() {
  try {
    const res1 = await fetch('https://aa1010203.neocities.org/');
    const text1 = await res1.text();
    
    const res2 = await fetch('https://chaichaichai.neocities.org/');
    const text2 = await res2.text();

    // Extract the json array from 'const questionData = [...]'
    const extractArray = (html) => {
      const startMark = 'const questionData = ';
      const endMark = '];';
      let startIdx = html.indexOf(startMark);
      if(startIdx === -1) return [];
      startIdx += startMark.length;
      const endIdx = html.indexOf(endMark, startIdx);
      if(endIdx === -1) return [];
      
      const jsonString = html.substring(startIdx, endIdx + 1);
      return JSON.parse(jsonString);
    };

    const data1 = extractArray(text1);
    const data2 = extractArray(text2);

    let idCounter = 1;
    const formatData = (sourceArr, sourceName) => {
      return sourceArr.map(q => {
        // q has opts as array, change it to generic A,B,C,D
        const optMap = {
          'A': q.opts[0],
          'B': q.opts[1],
          'C': q.opts[2],
          'D': q.opts[3],
        };
        const correctChar = ['A','B','C','D'][q.ans];
        
        // Remove <br> tags from content exactly as they rendered in the original site
        const content = q.q.replace(/<br>/g, '');

        return {
          id: `ext_${idCounter++}`,
          source: sourceName,
          content: content,
          options: optMap,
          correct_answer: correctChar,
          analysis: q.analysis || ''
        };
      });
    };

    const formatted1 = formatData(data1, 'aa1010203 資料庫');
    const formatted2 = formatData(data2, 'chaichaichai 資料庫');

    const combined = [...formatted1, ...formatted2];

    if (!fs.existsSync('./src/data')) {
      fs.mkdirSync('./src/data', { recursive: true });
    }

    fs.writeFileSync('./src/data/questions.json', JSON.stringify(combined, null, 2), 'utf-8');
    console.log(`Successfully fetched and merged ${combined.length} questions into src/data/questions.json`);

  } catch(e) {
    console.error(e);
  }
}

fetchQuestions();
