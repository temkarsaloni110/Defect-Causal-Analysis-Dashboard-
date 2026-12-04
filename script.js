const sampleData = [
 {date:"2026-11-01",severity:"High",category:"UI defects",root_cause:"Inconsistent design guidelines"},
 {date:"2026-11-02",severity:"Medium",category:"UI defects",root_cause:"Insufficient review"},
 {date:"2026-11-03",severity:"High",category:"UI defects",root_cause:"Outdated UI components"},
 {date:"2026-11-04",severity:"Critical",category:"Integration",root_cause:"API contract mismatch"},
 {date:"2026-11-05",severity:"High",category:"Integration",root_cause:"Missing interface validation"},
 {date:"2026-11-06",severity:"Medium",category:"Integration",root_cause:"Test environment configuration"},
 {date:"2026-11-07",severity:"Low",category:"Performance",root_cause:"Inefficient database query"},
 {date:"2026-11-08",severity:"High",category:"Performance",root_cause:"Resource configuration"},
 {date:"2026-11-09",severity:"Medium",category:"Performance",root_cause:"Limited load testing"},
 {date:"2026-11-10",severity:"Critical",category:"Functional",root_cause:"Incomplete requirements"},
 {date:"2026-11-11",severity:"High",category:"Functional",root_cause:"Missing test cases"},
 {date:"2026-11-12",severity:"Medium",category:"Functional",root_cause:"Unclear acceptance criteria"},
 {date:"2026-11-13",severity:"Low",category:"Security",root_cause:"Outdated dependency"},
 {date:"2026-11-14",severity:"High",category:"Security",root_cause:"Insufficient security review"},
 {date:"2026-11-15",severity:"Medium",category:"UI defects",root_cause:"Browser compatibility"},
 {date:"2026-11-16",severity:"Low",category:"Functional",root_cause:"Data validation gap"},
 {date:"2026-11-17",severity:"High",category:"Integration",root_cause:"Incomplete integration tests"},
 {date:"2026-11-18",severity:"Medium",category:"Performance",root_cause:"Inefficient database query"},
 {date:"2026-11-19",severity:"Low",category:"UI defects",root_cause:"Inconsistent design guidelines"},
 {date:"2026-11-20",severity:"Critical",category:"Security",root_cause:"Access control configuration"}
];
let allData=[...sampleData], filtered=[];
let paretoChart, severityChart;
const $=id=>document.getElementById(id);
function normalize(row){return {date:String(row.date||row.Date||"").slice(0,10),severity:String(row.severity||row.Severity||"Medium"),category:String(row.category||row.Category||"Uncategorized"),root_cause:String(row.root_cause||row.rootCause||row["root cause"]||row.RootCause||"Not specified")};}
function countBy(key,data=filtered){return data.reduce((a,r)=>(a[r[key]]=(a[r[key]]||0)+1,a),{});}
function applyFilters(){
 const sev=$("severityFilter").value,from=$("fromDate").value,to=$("toDate").value;
 filtered=allData.filter(r=>(sev==="All"||r.severity.toLowerCase()===sev.toLowerCase())&&(!from||r.date>=from)&&(!to||r.date<=to));
 render();
}
function render(){
 const cats=countBy("category"), sorted=Object.entries(cats).sort((a,b)=>b[1]-a[1]), total=filtered.length;
 const top=sorted[0]||["—",0], high=filtered.filter(r=>["critical","high"].includes(r.severity.toLowerCase())).length;
 $("totalMetric").textContent=total;$("topMetric").textContent=top[0];$("highMetric").textContent=high;
 $("shareMetric").textContent=total?Math.round(top[1]/total*100)+"%":"0%";
 drawPareto(sorted,total);drawSeverity();renderCategorySelect(sorted);renderFishbone();renderInsights(sorted,total);renderTable();
}
function drawPareto(sorted,total){
 const labels=sorted.map(x=>x[0]),values=sorted.map(x=>x[1]);let running=0;
 const cumulative=values.map(v=>{running+=v;return total?Math.round(running/total*100):0;});
 if(paretoChart)paretoChart.destroy();
 paretoChart=new Chart($("paretoChart"),{type:"bar",data:{labels,datasets:[
 {label:"Defect count",data:values,backgroundColor:"#5277e8",borderRadius:5,yAxisID:"y"},
 {label:"Cumulative %",data:cumulative,type:"line",borderColor:"#ed9b42",backgroundColor:"#ed9b42",pointRadius:3,tension:.25,yAxisID:"y1"}
 ]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom",labels:{boxWidth:10,font:{size:10}}}},scales:{x:{ticks:{font:{size:10}}},y:{beginAtZero:true,ticks:{precision:0}},y1:{position:"right",min:0,max:100,grid:{drawOnChartArea:false},ticks:{callback:v=>v+"%"}}}}});
}
function drawSeverity(){
 const order=["Critical","High","Medium","Low"],counts=countBy("severity");
 if(severityChart)severityChart.destroy();
 severityChart=new Chart($("severityChart"),{type:"doughnut",data:{labels:order,datasets:[{data:order.map(s=>counts[s]||counts[s.toLowerCase()]||0),backgroundColor:["#e65d66","#f2a044","#5277e8","#21a69a"],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,cutout:"65%",plugins:{legend:{position:"bottom",labels:{boxWidth:10,font:{size:10}}}}}});
}
function renderCategorySelect(sorted){const sel=$("categorySelect"),old=sel.value;sel.innerHTML=sorted.map(([c])=>`<option>${escapeHtml(c)}</option>`).join("");if([...sel.options].some(o=>o.value===old))sel.value=old;}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderFishbone(){
 const category=$("categorySelect").value||"Defects";$("fishHead").textContent=category;
 const causes=filtered.filter(r=>r.category===category).map(r=>r.root_cause);
 const groups=[["Methods",causes.filter(c=>/review|test|requirement|criteria|process/i.test(c))],["Machines / Tools",causes.filter(c=>/tool|environment|browser|component|configuration|api/i.test(c))],["Materials / Data",causes.filter(c=>/data|database|dependency|resource/i.test(c))],["Manpower / People",causes.filter(c=>/unclear|training|communication|skill/i.test(c))]];
 const assigned=new Set(groups.flatMap(g=>g[1]));const leftovers=causes.filter(c=>!assigned.has(c));leftovers.forEach((c,i)=>groups[i%4][1].push(c));
 $("bones").innerHTML=groups.map((g,i)=>`<div class="bone-group ${i>1?"bottom":""}"><h3>${g[0]}</h3>${(g[1].length?g[1]:["No recorded cause"]).slice(0,4).map(c=>`<span class="cause">${escapeHtml(c)}</span>`).join("")}</div>`).join("");
}
function renderInsights(sorted,total){
 const top=sorted[0],topShare=top&&total?Math.round(top[1]/total*100):0;
 const critical=filtered.filter(r=>r.severity.toLowerCase()==="critical").length;
 const recs=[
 ["Prioritize the leading category",top?`${top[0]} accounts for ${topShare}% of the selected defects. Review its causes first and track whether corrective actions reduce recurrence.`:"Import defect records to generate category insights."],
 ["Review high-priority defects",`${critical} critical defect(s) are present. Assign owners, confirm impact and verify fixes before release.`],
 ["Improve root-cause prevention","Use peer reviews, clear acceptance criteria, representative test data and repeatable regression tests. Reassess the Pareto chart after each improvement cycle."]
 ];
 $("insights").innerHTML=recs.map(x=>`<div class="insight"><b>${x[0]}</b><p>${x[1]}</p></div>`).join("");
}
function renderTable(){
 $("dataTable").innerHTML=filtered.slice(0,100).map(r=>`<tr><td>${escapeHtml(r.date)}</td><td><span class="severity-pill">${escapeHtml(r.severity)}</span></td><td>${escapeHtml(r.category)}</td><td>${escapeHtml(r.root_cause)}</td></tr>`).join("");
 $("recordCount").textContent=`Showing ${Math.min(filtered.length,100)} of ${filtered.length} filtered records.`;
}
function downloadCSV(rows){
 const header=["date","severity","category","root_cause"];const lines=[header.join(","),...rows.map(r=>header.map(k=>`"${String(r[k]).replace(/"/g,'""')}"`).join(","))];
 const blob=new Blob([lines.join("\n")],{type:"text/csv"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="filtered_defect_data.csv";a.click();URL.revokeObjectURL(url);
}
$("fileInput").addEventListener("change",async e=>{
 const file=e.target.files[0];if(!file)return;
 try{const text=await file.text();let rows;
 if(file.name.toLowerCase().endsWith(".json")){const parsed=JSON.parse(text);rows=Array.isArray(parsed)?parsed:(parsed.defects||parsed.data||[]);}
 else{const lines=text.trim().split(/\r?\n/),headers=lines.shift().split(",").map(x=>x.trim().replace(/^"|"$/g,""));rows=lines.map(line=>{const vals=line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)||[];const obj={};headers.forEach((h,i)=>obj[h]=(vals[i]||"").replace(/,$/,"").replace(/^"|"$/g,"").replace(/""/g,'"'));return obj;});}
 const normalized=rows.map(normalize).filter(r=>r.date&&r.category);if(!normalized.length)throw Error("No valid rows found");
 allData=normalized;applyFilters();
 }catch(err){alert("Could not read file. Please check the CSV/JSON format and required fields.");}
});
$("sampleBtn").addEventListener("click",()=>{allData=[...sampleData];$("fileInput").value="";$("severityFilter").value="All";$("fromDate").value="";$("toDate").value="";applyFilters();});
$("resetBtn").addEventListener("click",()=>{$("severityFilter").value="All";$("fromDate").value="";$("toDate").value="";applyFilters();});
["severityFilter","fromDate","toDate"].forEach(id=>$(id).addEventListener("change",applyFilters));
$("categorySelect").addEventListener("change",renderFishbone);
$("exportBtn").addEventListener("click",()=>downloadCSV(filtered));
applyFilters();