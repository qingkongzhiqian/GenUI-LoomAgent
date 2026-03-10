const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    // Check if styles are present
    const hasStylesheet = data.includes('layout.css');
    const hasTailwindClasses = data.includes('bg-white') || data.includes('text-');
    const hasInlineStyles = data.includes('style=');
    const hasOpacityZero = data.includes('opacity:0');
    const hasMotionElements = data.includes('motion');
    
    console.log('\n=== PAGE ANALYSIS ===\n');
    console.log('✓ Stylesheet linked:', hasStylesheet);
    console.log('✓ Tailwind classes present:', hasTailwindClasses);
    console.log('✓ Inline styles present:', hasInlineStyles);
    console.log('⚠ Elements with opacity:0:', hasOpacityZero);
    console.log('✓ Motion/animation elements:', hasMotionElements);
    
    // Extract visible text content
    const bodyMatch = data.match(/<body[^>]*>([\s\S]*)<\/body>/);
    if (bodyMatch) {
      const body = bodyMatch[1];
      
      // Check for key elements
      console.log('\n=== CONTENT CHECK ===\n');
      console.log('✓ LOOM logo:', body.includes('LOOM'));
      console.log('✓ Greeting text:', body.includes('下午好') || body.includes('早上好'));
      console.log('✓ Username:', body.includes('张三'));
      console.log('✓ Status cards:', body.includes('运行天数'));
      console.log('✓ Card stack:', body.includes('智能提醒'));
      console.log('✓ Navigation:', body.includes('首页') && body.includes('对话'));
    }
    
    // Check for specific styling
    console.log('\n=== STYLING CHECK ===\n');
    console.log('✓ Brand color (#F8843F):', data.includes('#F8843F'));
    console.log('✓ White background:', data.includes('bg-white'));
    console.log('✓ Glass nav effect:', data.includes('glass-nav'));
    console.log('✓ Brand line:', data.includes('brand-line'));
    
    // Count opacity:0 elements
    const opacityZeroCount = (data.match(/opacity:0/g) || []).length;
    console.log('\n⚠ WARNING: Found', opacityZeroCount, 'elements with opacity:0');
    console.log('   These elements are invisible until animations run!');
    
    console.log('\n=== CONCLUSION ===\n');
    if (hasStylesheet && hasTailwindClasses) {
      console.log('✓ Page IS styled - CSS is loaded and applied');
      if (hasOpacityZero) {
        console.log('⚠ BUT: Some elements start invisible (Framer Motion animations)');
        console.log('   Elements will fade in once JavaScript executes');
      }
    } else {
      console.log('✗ Page may NOT be styled properly');
    }
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.end();
