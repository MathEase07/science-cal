
// Graphing Calculator JS - supports multiple equations separated by newline or semicolon
function loadPlotlyFallback(){
  if(typeof Plotly === 'undefined'){
    var s = document.createElement('script');
    s.src = 'https://cdn.plot.ly/plotly-2.24.1.min.js';
    s.onload = function(){ console.log('Plotly loaded from CDN'); };
    s.onerror = function(){ alert('Plotly failed to load. For offline use, add plotly.min.js to media.'); };
    document.head.appendChild(s);
  }
}
loadPlotlyFallback();

function preprocessExpr(expr){
  expr = expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/\^/g,'**');
  expr = expr.replace(/π/g,'Math.PI').replace(/\be\b/g,'Math.E');
  expr = expr.replace(/(\d+(\.\d+)?)!/g, 'fact($1)');
  return expr;
}
function fact(n){ n = Number(n); if(n<0) return NaN; if(n===0) return 1; var r=1; for(var i=1;i<=Math.floor(n);i++) r*=i; return r; }
function degToRad(d){ return d * Math.PI / 180; }
function radToDeg(r){ return r * 180 / Math.PI; }
function sin_r(x){ return Math.sin(x); }
function cos_r(x){ return Math.cos(x); }
function tan_r(x){ return Math.tan(x); }
function asin_r(x){ return Math.asin(x); }
function acos_r(x){ return Math.acos(x); }
function atan_r(x){ return Math.atan(x); }

function plotEquations(){
  var eqText = document.getElementById('equations').value;
  var lines = eqText.split(/[\n;]+/).map(function(s){ return s.trim(); }).filter(Boolean);
  var mode = document.getElementById('mode').value;
  var xmin = parseFloat(document.getElementById('xmin').value) || -10;
  var xmax = parseFloat(document.getElementById('xmax').value) || 10;
  var samples = parseInt(document.getElementById('samples') ? document.getElementById('samples').value : 300) || 300;
  if(lines.length === 0){ alert('Enter at least one equation, e.g. sin(x) or x^2'); return; }
  if(typeof Plotly === 'undefined'){ alert('Plotly not loaded. Online: allow CDN or upload plotly.min.js for offline.'); return; }
  var xvals = [];
  for(var i=0;i<samples;i++){ xvals.push(xmin + (xmax - xmin) * i / (samples - 1)); }
  var data = [];
  lines.forEach(function(expr, idx){
    var processed = preprocessExpr(expr);
    try {
      var fn = new Function('x','degToRad','sin_r','cos_r','tan_r','asin_r','acos_r','atan_r','Math','fact',
                           'return ' + processed + ';');
      var yvals = xvals.map(function(xraw){
        try{
          var x = xraw;
          // Provide trig wrappers that respect mode
          var sin = mode==='deg' ? function(a){ return sin_r(degToRad(a)); } : function(a){ return sin_r(a); };
          var cos = mode==='deg' ? function(a){ return cos_r(degToRad(a)); } : function(a){ return cos_r(a); };
          var tan = mode==='deg' ? function(a){ return tan_r(degToRad(a)); } : function(a){ return tan_r(a); };
          var asin = mode==='deg' ? function(a){ return radToDeg(asin_r(a)); } : function(a){ return asin_r(a); };
          var acos = mode==='deg' ? function(a){ return radToDeg(acos_r(a)); } : function(a){ return acos_r(a); };
          var atan = mode==='deg' ? function(a){ return radToDeg(atan_r(a)); } : function(a){ return atan_r(a); };
          var res = fn(x, degToRad, sin, cos, tan, asin, acos, atan, Math, fact);
          if(res === Infinity || res === -Infinity) return null;
          if(isNaN(res)) return null;
          return res;
        }catch(e){
          return null;
        }
      });
      data.push({ x: xvals, y: yvals, name: expr || ('f'+(idx+1)), mode: 'lines' });
    } catch(e){
      console.error('Failed to create function for', expr, e);
    }
  });
  var layout = { title: document.getElementById('title') ? document.getElementById('title').value : 'Graph', xaxis: {range:[xmin,xmax]}, yaxis: {autorange:true} };
  Plotly.newPlot('plot', data, layout, {responsive:true});
}

function sampleEquations(){ document.getElementById('equations').value = 'sin(x)\\ncos(x)\\nx^2'; }
