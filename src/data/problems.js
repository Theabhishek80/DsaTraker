// Each run() records real steps from your input. `line` is the 0-based line in `code`.
const rec = () => {
  const f = [];
  return [f, (arr, line, msg, why, ptr = {}, vars = {}, on = []) =>
    f.push({ arr: [...arr], line, msg, why, ptr, vars: { ...vars }, on })];
};
const P = (id, title, pattern, arr, extra, given, clues, brute, time, space, cases, code, run) =>
  ({ id, title, pattern, arr, extra, given, clues, brute, time, space, cases, code: code.split("\n"), run });

export default [
P("two-sum","Two Sum","Hashing","2,7,11,15",{k:9},
"Given numbers and a target, return the indexes of two numbers that add up to the target.",
"“Find a pair” in unsorted data: remember what you have seen.",
["Try every pair","O(n²)","O(1)"],"O(n)","O(n)",["O(1)","O(n)","O(n)"],
`Map<Integer,Integer> seen = new HashMap<>();
for (int i = 0; i < a.length; i++) {
  int need = target - a[i];
  if (seen.containsKey(need)) return new int[]{seen.get(need), i};
  seen.put(a[i], i);
}
return new int[0];`,
(a,k)=>{const [f,s]=rec(),m=new Map();for(let i=0;i<a.length;i++){const need=k-a[i];s(a,2,`At ${a[i]}, we need ${need}`,"Only this partner can complete the target.",{i},{need,seen:[...m.keys()].join(" ")},[i]);
if(m.has(need)){s(a,3,`Found: indexes ${m.get(need)} and ${i}`,"The partner was stored earlier.",{i},{},[m.get(need),i]);return f;}m.set(a[i],i);s(a,4,`Store ${a[i]}`,"A later number may need it.",{i},{seen:[...m.keys()].join(" ")});}s(a,6,"No pair exists","Every number was checked.");return f;}),

P("move-zeroes","Move Zeroes","Fast and slow pointers","0,1,0,3,12",{},
"Move all zeroes to the end, keeping the other numbers in order, in place.",
"“In place” and “keep order”: one pointer reads, one writes.",
["Copy into a new array","O(n)","O(n)"],"O(n)","O(1)",["O(n)","O(n)","O(n)"],
`int slow = 0;
for (int fast = 0; fast < a.length; fast++) {
  if (a[fast] != 0) {
    int t = a[slow]; a[slow] = a[fast]; a[fast] = t;
    slow++;
  }
}`,
(a)=>{const [f,s]=rec();let w=0;for(let r=0;r<a.length;r++){s(a,2,`Read ${a[r]}`,a[r]?"Non-zero, so it belongs at slow.":"Zero, so only fast moves.",{slow:w,fast:r},{},[r]);if(a[r]){[a[w],a[r]]=[a[r],a[w]];s(a,3,`Swap positions ${w} and ${r}`,"Everything before slow stays non-zero and in order.",{slow:w,fast:r},{},[w,r]);w++;}}s(a,6,"Done","All zeroes are at the end.");return f;}),

P("container","Container With Most Water","Two pointers","1,8,6,2,5,4,8,3,7",{},
"Each number is a wall height. Pick two walls that hold the most water.",
"A pair from both ends where width shrinks as you move.",
["Check every pair","O(n²)","O(1)"],"O(n)","O(1)",["O(n)","O(n)","O(n)"],
`int l = 0, r = h.length - 1, best = 0;
while (l < r) {
  best = Math.max(best, (r - l) * Math.min(h[l], h[r]));
  if (h[l] < h[r]) l++;
  else r--;
}
return best;`,
(a)=>{const [f,s]=rec();let l=0,r=a.length-1,best=0;while(l<r){const area=(r-l)*Math.min(a[l],a[r]);best=Math.max(best,area);s(a,2,`Area = ${r-l} × ${Math.min(a[l],a[r])} = ${area}`,"The shorter wall limits the water.",{L:l,R:r},{area,best},[l,r]);const left=a[l]<a[r];s(a,left?3:4,`Move ${left?"left":"right"} pointer`,"Keeping the shorter wall can never give a bigger area with less width.",{L:l,R:r},{best});left?l++:r--;}s(a,6,`Answer: ${best}`,"The pointers met.",{},{best});return f;}),

P("max-average","Maximum Average Subarray","Fixed sliding window","1,12,-5,-6,50,3",{k:4},
"Find the largest average of any k neighbouring numbers.",
"“Contiguous” with a fixed size k.",
["Re-add every window","O(n·k)","O(1)"],"O(n)","O(1)",["O(n)","O(n)","O(n)"],
`int sum = 0;
for (int i = 0; i < k; i++) sum += a[i];
int best = sum;
for (int r = k; r < a.length; r++) {
  sum += a[r] - a[r - k];
  best = Math.max(best, sum);
}
return (double) best / k;`,
(a,k)=>{const [f,s]=rec();if(k<1||k>a.length)return f;let sum=a.slice(0,k).reduce((x,y)=>x+y,0),best=sum;const win=r=>Array.from({length:k},(_,j)=>r-j);s(a,1,`First window sum = ${sum}`,"Build the window once.",{L:0,R:k-1},{sum,best},win(k-1));for(let r=k;r<a.length;r++){sum+=a[r]-a[r-k];best=Math.max(best,sum);s(a,4,`Add ${a[r]}, remove ${a[r-k]}`,"Neighbouring windows share the rest, so don't re-add it.",{L:r-k+1,R:r},{sum,best},win(r));}s(a,7,`Answer: ${best/k}`,"Every window was checked.",{},{best});return f;}),

P("longest-substring","Longest Substring Without Repeating Characters","Variable sliding window","abcabcbb",{text:true},
"Find the length of the longest stretch with no repeated character.",
"“Longest contiguous” with a rule to keep true.",
["Check every substring","O(n³)","O(n)"],"O(n)","O(n)",["O(n)","O(n)","O(n)"],
`Set<Character> set = new HashSet<>();
int l = 0, best = 0;
for (int r = 0; r < s.length(); r++) {
  while (set.contains(s.charAt(r)))
    set.remove(s.charAt(l++));
  set.add(s.charAt(r));
  best = Math.max(best, r - l + 1);
}
return best;`,
(a)=>{const [f,s]=rec(),set=new Set();let l=0,best=0;const win=r=>a.map((_,i)=>i).filter(i=>i>=l&&i<=r);for(let r=0;r<a.length;r++){while(set.has(a[r])){s(a,4,`'${a[r]}' repeats: drop '${a[l]}'`,"Shrink until the window is valid.",{L:l,R:r},{window:[...set].join(""),best},win(r));set.delete(a[l++]);}set.add(a[r]);best=Math.max(best,r-l+1);s(a,6,`Add '${a[r]}'`,"The window has no repeats now.",{L:l,R:r},{window:[...set].join(""),best},win(r));}s(a,8,`Answer: ${best}`,"The right pointer reached the end.",{},{best});return f;}),

P("binary-search","Binary Search","Binary search","-1,0,3,5,9,12",{k:9,sorted:true},
"Find the index of the target in a sorted array.",
"Sorted input and a request for O(log n).",
["Scan left to right","O(n)","O(1)"],"O(log n)","O(1)",["O(1)","O(log n)","O(log n)"],
`int l = 0, r = a.length - 1;
while (l <= r) {
  int m = l + (r - l) / 2;
  if (a[m] == target) return m;
  if (a[m] < target) l = m + 1;
  else r = m - 1;
}
return -1;`,
(a,k)=>{const [f,s]=rec();let l=0,r=a.length-1;while(l<=r){const m=l+((r-l)>>1);s(a,2,`Middle value is ${a[m]}`,"The middle splits the search space in half.",{L:l,M:m,R:r},{target:k},[m]);if(a[m]===k){s(a,3,`Found at index ${m}`,"Middle equals target.",{M:m},{},[m]);return f;}const up=a[m]<k;s(a,up?4:5,up?"Discard the left half":"Discard the right half",`Sorted order means the target cannot be ${up?"at or left of":"at or right of"} the middle.`,{L:l,M:m,R:r});up?l=m+1:r=m-1;}s(a,7,"Not found: -1","The search space is empty.");return f;}),

P("max-subarray","Maximum Subarray","Kadane's algorithm","-2,1,-3,4,-1,2,1,-5,4",{},
"Find the largest sum of any contiguous part.",
"“Largest sum, contiguous”, with negative numbers.",
["Sum every subarray","O(n²)","O(1)"],"O(n)","O(1)",["O(n)","O(n)","O(n)"],
`int cur = a[0], best = a[0];
for (int i = 1; i < a.length; i++) {
  cur = Math.max(a[i], cur + a[i]);
  best = Math.max(best, cur);
}
return best;`,
(a)=>{const [f,s]=rec();let cur=a[0],best=a[0];s(a,0,`Start with ${cur}`,"A subarray needs at least one number.",{i:0},{cur,best},[0]);for(let i=1;i<a.length;i++){const fresh=a[i]>cur+a[i];cur=Math.max(a[i],cur+a[i]);best=Math.max(best,cur);s(a,2,fresh?`Start again at ${a[i]}`:`Extend with ${a[i]}`,fresh?"The old sum was negative and only hurts.":"The old sum still helps.",{i},{cur,best},[i]);}s(a,5,`Answer: ${best}`,"Every ending position was considered.",{},{best});return f;}),

P("three-sum","Three Sum","Sorting and two pointers","-1,0,1,2,-1,-4",{sorted:true},
"Find all unique triplets that add to zero.",
"Fix one number; the rest is Two Sum on sorted data.",
["Try every triplet","O(n³)","O(1) plus output"],"O(n²)","O(1) plus output and sorting",["O(n²)","O(n²)","O(n²)"],
`Arrays.sort(a);
List<List<Integer>> res = new ArrayList<>();
for (int i = 0; i < a.length - 2; i++) {
  if (i > 0 && a[i] == a[i-1]) continue;
  int l = i + 1, r = a.length - 1;
  while (l < r) {
    int sum = a[i] + a[l] + a[r];
    if (sum < 0) l++;
    else if (sum > 0) r--;
    else {
      res.add(List.of(a[i], a[l++], a[r--]));
      while (l < r && a[l] == a[l-1]) l++;
    }
  }
}
return res;`,
(a)=>{const [f,s]=rec(),res=[];for(let i=0;i<a.length-2;i++){if(i&&a[i]===a[i-1])continue;let l=i+1,r=a.length-1;while(l<r){const sum=a[i]+a[l]+a[r],p={i,L:l,R:r};s(a,6,`${a[i]} + ${a[l]} + ${a[r]} = ${sum}`,sum<0?"Too small, so move L right.":sum>0?"Too big, so move R left.":"Zero: save it and move both.",p,{sum,found:res.join(" | ")},[i,l,r]);if(sum<0)l++;else if(sum>0)r--;else{res.push(`[${a[i]},${a[l++]},${a[r--]}]`);while(l<r&&a[l]===a[l-1])l++;}}}s(a,15,`Found ${res.length} triplet(s)`,"Duplicates were skipped.",{},{found:res.join(" | ")});return f;}),
];
