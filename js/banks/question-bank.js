(function buildQuestionBank() {
  const items = [];
  const seenQ = new Set();

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function addChoice(level, topic, q, correct, wrongs, explain) {
    const key = String(q).replace(/\s+/g, " ").trim().toLowerCase();
    if (seenQ.has(key)) return;
    const bodies = [];
    const used = new Set();
    function pushBody(v) {
      const s = String(v);
      if (used.has(s)) return;
      used.add(s);
      bodies.push(s);
    }
    pushBody(correct);
    for (const w of wrongs) pushBody(w);
    let bump = 1;
    while (bodies.length < 4) {
      pushBody("Option " + (bodies.length + 1) + "·" + bump);
      bump++;
      if (bump > 8) break;
    }
    if (bodies.length < 4) return;
    const four = bodies.slice(0, 4);
    const opts = four.map((b, i) => String.fromCharCode(65 + i) + ". " + b);
    seenQ.add(key);
    items.push({ level, topic, q, opts, answer: "a", explain: explain || String(correct) });
  }

  function toIp(n) {
    n = n >>> 0;
    return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  }
  function maskFromPrefix(p) {
    const m = p === 0 ? 0 : (~0 << (32 - p)) >>> 0;
    return toIp(m);
  }
  function netOf(ip, p) {
    const m = p === 0 ? 0 : (~0 << (32 - p)) >>> 0;
    return toIp((ip & m) >>> 0);
  }
  function bcastOf(ip, p) {
    const m = p === 0 ? 0 : (~0 << (32 - p)) >>> 0;
    return toIp((ip | (~m >>> 0)) >>> 0);
  }
  function ipInt(a, b, c, d) {
    return (((a << 24) | (b << 16) | (c << 8) | d) >>> 0);
  }

  for (let p = 18; p <= 30; p++) {
    const hosts = Math.pow(2, 32 - p) - 2;
    addChoice("easy", "Networks", `Usable IPv4 hosts in one /${p} subnet?`, hosts, [hosts + 2, Math.pow(2, 32 - p), Math.max(hosts - 2, 0)], `2^(32-${p})−2 = ${hosts}`);
    addChoice("easy", "Networks", `Dotted mask for prefix /${p}?`, maskFromPrefix(p), [maskFromPrefix(Math.max(p - 1, 1)), maskFromPrefix(Math.min(p + 1, 32)), "255.255.255.0"], `/${p} → ${maskFromPrefix(p)}`);
  }

  const prefixes = [20, 21, 22, 23, 24, 25, 26, 27, 28];
  let k = 0;
  for (const a of [10, 11, 13, 172, 192, 198, 203]) {
    for (let c = 1; c <= 14; c++) {
      const ip = ipInt(a, a === 172 ? 16 : 8, c * 5, 19 + c);
      const p = prefixes[k++ % prefixes.length];
      const dotted = toIp(ip);
      addChoice("medium", "Networks", `Network ID of ${dotted}/${p}?`, netOf(ip, p), [bcastOf(ip, p), dotted, toIp(ip + 256)], `AND with /${p} mask`);
      addChoice("medium", "Networks", `Broadcast of ${dotted}/${p}?`, bcastOf(ip, p), [netOf(ip, p), dotted, "255.255.255.255"], `Host bits all 1`);
    }
  }

  const ports = [["FTP data", 20], ["FTP control", 21], ["SSH", 22], ["Telnet", 23], ["SMTP", 25], ["DNS", 53], ["DHCP server", 67], ["DHCP client", 68], ["TFTP", 69], ["HTTP", 80], ["POP3", 110], ["NTP", 123], ["IMAP", 143], ["SNMP", 161], ["LDAP", 389], ["HTTPS", 443], ["SMTPS", 465], ["Syslog", 514], ["Submission", 587], ["LDAPS", 636], ["IMAPS", 993], ["POP3S", 995], ["MySQL", 3306], ["RDP", 3389], ["PostgreSQL", 5432], ["Redis", 6379], ["Alt HTTP", 8080], ["MongoDB", 27017]];
  for (const [name, port] of ports) {
    addChoice("easy", "Networks", `Well-known port for ${name}?`, port, [port + 1, port === 80 ? 443 : 80, port + 10], `${name} → ${port}`);
  }

  const layerMap = [["HTTP", "Application"], ["SMTP", "Application"], ["FTP", "Application"], ["DNS", "Application"], ["SNMP", "Application"], ["TCP", "Transport"], ["UDP", "Transport"], ["SCTP", "Transport"], ["IP", "Network"], ["ICMP", "Network"], ["IGMP", "Network"], ["Ethernet", "Data link"], ["PPP", "Data link"], ["Wi-Fi MAC", "Data link"], ["Copper/fiber signaling", "Physical"]];
  for (const [proto, layer] of layerMap) {
    addChoice("easy", "Networks", `Exam-layer mapping: ${proto} belongs mainly to which layer?`, layer, ["Session only (no other mapping)", "Presentation cipher only", "Physical radio only"], proto + " → " + layer);
  }

  for (const ps of [512, 1024, 2048, 4096, 8192, 16384, 32768]) {
    const bits = Math.log2(ps);
    addChoice("easy", "OS", `Offset bits for page size ${ps} bytes?`, bits, [bits - 1, bits + 1, 16], `${ps}=2^${bits}`);
  }
  for (const pages of [64, 128, 256, 512, 1024, 2048, 4096]) {
    for (const ps of [1024, 2048, 4096]) {
      const logical = Math.log2(pages) + Math.log2(ps);
      addChoice("medium", "OS", `${pages} pages × ${ps} B. Logical address bits?`, logical, [Math.log2(pages), Math.log2(ps), logical + 2], `vpn+offset=${logical}`);
    }
  }
  for (const frames of [32, 64, 128, 256, 512, 1024]) {
    for (const ps of [1024, 2048, 4096, 8192]) {
      const phys = Math.log2(frames) + Math.log2(ps);
      addChoice("medium", "OS", `${frames} frames × ${ps} B. Physical address bits?`, phys, [Math.log2(frames), Math.log2(ps), phys + 3], `pfn+offset=${phys}`);
    }
  }

  const algos = [["Merge Sort worst", "O(n log n)"], ["Heap Sort worst", "O(n log n)"], ["Quick Sort average", "O(n log n)"], ["Quick Sort worst (bad pivot)", "O(n²)"], ["Insertion worst", "O(n²)"], ["Insertion best (sorted)", "O(n)"], ["Bubble worst", "O(n²)"], ["Selection typical", "O(n²)"], ["Binary search", "O(log n)"], ["Linear search worst", "O(n)"], ["DFS/BFS adj list", "O(V+E)"], ["Counting sort", "O(n+k)"]];
  for (const [name, bigo] of algos) {
    addChoice("easy", "DSA", `Textbook time of ${name}?`, bigo, ["O(n!)", "O(1) always", "O(n^6)"], name + " → " + bigo);
  }
  for (let n = 4; n <= 18; n++) {
    addChoice("easy", "DSA", `Edges in a tree with ${n} vertices?`, n - 1, [n, n + 1, 2 * n], "n−1");
  }

  for (let cs = 0x1100; cs <= 0x1900; cs += 0x80) {
    for (let ip = 0x0020; ip <= 0x0120; ip += 0x40) {
      const pa = ((cs << 4) + ip) & 0xfffff;
      addChoice("medium", "COA", `8086 PA for CS=${cs.toString(16).toUpperCase()}H IP=${ip.toString(16).toUpperCase()}H?`, pa.toString(16).toUpperCase() + "H", [(pa + 32).toString(16).toUpperCase() + "H", cs.toString(16).toUpperCase() + "H", ip.toString(16).toUpperCase() + "H"], "CS×16+IP");
    }
  }
  for (let sec = 256; sec <= 1024; sec *= 2) {
    for (let spt of [32, 48, 63, 64]) {
      addChoice("medium", "COA", `Track capacity: ${sec} B/sector × ${spt} sectors?`, sec * spt, [sec, spt, sec + spt], `${sec}×${spt}`);
    }
  }
  for (const B of [1000, 2000, 3000, 3100, 4000]) {
    for (const M of [2, 4, 8, 16]) {
      const C = 2 * B * Math.log2(M);
      addChoice("medium", "Networks", `Nyquist capacity, B=${B} Hz, M=${M} levels (bps)?`, C, [B * Math.log2(M), 2 * B * M, B * M], "2B log2 M");
    }
  }

  for (let n = 2; n <= 70; n++) {
    addChoice("easy", "Digital", `Decimal ${n} as unsigned binary?`, n.toString(2), [(n + 1).toString(2), (n - 1).toString(2), n.toString(8)], n + "=" + n.toString(2));
    addChoice("easy", "Digital", `Binary ${n.toString(2)} as decimal?`, n, [n + 1, n - 1, n + 2], n.toString(2) + "→" + n);
  }
  for (let n = 11; n <= 95; n += 2) {
    addChoice("easy", "Digital", `Decimal ${n} as hex?`, n.toString(16).toUpperCase(), [(n + 1).toString(16).toUpperCase(), n.toString(8), String(n)], n.toString(16).toUpperCase());
  }
  for (let n = 6; n <= 40; n++) {
    const twos = (~n + 1) & 0xff;
    addChoice("medium", "Digital", `8-bit two's complement bit pattern of −${n}?`, twos.toString(2).padStart(8, "0"), [n.toString(2).padStart(8, "0"), (255 - n).toString(2).padStart(8, "0"), "00000000"], twos.toString(2).padStart(8, "0"));
  }

  for (let p = 6; p <= 35; p++) {
    for (const base of [50, 80, 125, 200, 240, 360]) {
      addChoice("easy", "Math", `${p}% of ${base}?`, (p * base) / 100, [p + base, base - p, (p * base) / 10], (p * base) / 100);
    }
  }
  for (const P of [1200, 1800, 2400, 3600, 4500, 7200]) {
    for (const r of [6, 9, 11, 15]) {
      for (const t of [1, 2, 4]) {
        addChoice("easy", "Math", `SI on ${P} at ${r}% for ${t} year(s)?`, (P * r * t) / 100, [P * r, (P * r * t) / 10, P], "Prt/100");
      }
    }
  }
  for (const P of [1500, 3000, 6000]) {
    for (const r of [5, 10, 20]) {
      const ci = Math.round(P * Math.pow(1 + r / 100, 2) - P);
      addChoice("medium", "Math", `CI on ${P} at ${r}% p.a. for 2 years?`, ci, [(P * r * 2) / 100, ci * 2, P], "P(1+r)^2−P");
    }
  }
  for (let a = 8; a <= 20; a++) {
    for (let b = a + 4; b <= 28; b += 4) {
      const days = Math.round(((a * b) / (a + b)) * 100) / 100;
      addChoice("medium", "Math", `Together days if A=${a} days, B=${b} days?`, days, [a + b, (a + b) / 2, a], "AB/(A+B)");
    }
  }
  for (const kmh of [18, 36, 54, 72, 90, 108, 126]) {
    addChoice("easy", "Math", `${kmh} km/h in m/s?`, (kmh * 5) / 18, [kmh / 18, (kmh * 18) / 5, kmh], "×5/18");
  }
  for (let a = 7; a <= 22; a++) {
    for (let b = 3; b <= 9; b++) {
      addChoice("easy", "Math", `${a} mod ${b}?`, a % b, [(a + 1) % b, b - 1, a + b], "remainder");
    }
  }
  for (let n = 5; n <= 24; n++) {
    addChoice("easy", "Math", `Sum 1..${n}?`, (n * (n + 1)) / 2, [n * n, 2 * n, n + 1], "n(n+1)/2");
    addChoice("easy", "Digital", `2^${n}?`, Math.pow(2, n), [n * 2, n * n, Math.pow(2, n - 1)], "power of two");
  }
  for (let i = 3; i <= 18; i++) {
    addChoice("easy", "Programming", `2+4+…+${2 * i} (first ${i} evens)?`, i * (i + 1), [i * i, 2 * i, i + 1], "i(i+1)");
  }

  for (const hit of [80, 90, 95, 99]) {
    for (const c of [1, 4, 8]) {
      for (const m of [40, 80, 100]) {
        const eat = Math.round((hit / 100 * c + (1 - hit / 100) * (c + m)) * 100) / 100;
        addChoice("hard", "COA", `EAT: hit ${hit}%, cache ${c} ns, miss goes cache+mem extra ${m} ns. EAT=h*c+(1-h)*(c+m)?`, eat, [c, m, c + m], eat + " ns");
      }
    }
  }

  const facts = [
    ["OS", "Zombie process: exited, PCB remains until parent wait().", "Zombie waits reaping", "Always swapped running", "Is init itself", "Holds CPU forever"],
    ["OS", "Mutex is normally unlocked only by the owner thread.", "Owner unlock", "Any thread always", "A page table", "A RAID level"],
    ["OS", "Belady's anomaly can appear with FIFO replacement.", "FIFO", "Optimal", "LRU (stack)", "Clock always never"],
    ["OS", "Convoy effect: short jobs stuck behind a long FCFS job.", "FCFS convoy", "Always SRTF", "Only LRU", "Banker's"],
    ["OS", "Thrashing: excessive paging, CPU mostly waiting on disk.", "Fault storm", "High CPU no paging", "No I/O", "Only deadlock"],
    ["OS", "Demand paging brings a page in on page fault.", "On fault", "All pages at exec always", "Never disk", "Into ALU only"],
    ["OS", "TLB caches virtual-to-physical translations.", "Translation cache", "Disk scheduler", "A mutex", "A file name"],
    ["DBMS", "Candidate key = minimal superkey.", "Minimal superkey", "Any superkey", "A view", "A trigger"],
    ["DBMS", "WHERE filters rows; HAVING filters groups.", "WHERE then HAVING", "HAVING first always", "Identical", "HAVING is DDL"],
    ["DBMS", "COUNT(col) skips NULL; COUNT(*) counts rows.", "NULL vs rows", "Both skip rows", "Need ORDER BY", "DDL"],
    ["DBMS", "Dirty read = read uncommitted data.", "Uncommitted", "Phantom only", "Page fault", "CRC fail"],
    ["DBMS", "PRIMARY KEY: unique and NOT NULL.", "UNIQUE NOT NULL", "Duplicates OK", "Must be VARCHAR", "A view"],
    ["DBMS", "FOREIGN KEY enforces referential integrity.", "Referential", "CPU schedule", "CRC", "NAT"],
    ["DBMS", "UNION removes duplicates; UNION ALL keeps them.", "UNION distinct", "ALL removes more", "Same always", "A join"],
    ["Security", "Parameterized queries stop classic SQL injection.", "Prepared statements", "Disable TLS", "Bigger MTU", "More RAM"],
    ["Security", "HttpOnly cookie: not readable from JavaScript.", "No document.cookie", "Replaces TLS", "Stops CSRF alone", "Encrypts HDD"],
    ["Security", "AES symmetric; RSA asymmetric.", "AES vs RSA", "Both hashes", "AES is OSPF", "RSA is RAID"],
    ["Security", "Salt defeats precomputed rainbow tables.", "Per-password salt", "A firewall", "TLS version", "/24 prefix"],
    ["Security", "Digital signature: sign with private, verify with public.", "Private sign", "AES only", "Availability only", "CDN"],
    ["Web", "401 Unauthorized vs 403 Forbidden.", "Auth vs forbid", "Both OK", "401 redirect", "403 created"],
    ["Web", "GET should be safe/idempotent fetch.", "Safe GET", "Always DELETE", "Self-encrypting", "A DBMS"],
    ["Web", "Origin = scheme + host + port.", "SOP tuple", "Path only", "Cookie name", "MAC"],
    ["Web", "no-store means do not keep the response in cache.", "Do not store", "Cache forever", "Gzip", "Upgrade WS"],
    ["Programming", "Constructor runs when an object is created.", "On create", "On exit only", "On SELECT", "Never Java"],
    ["Programming", "Recursion needs a base case.", "Base case", "Mutex always", "SQL", "GPU"],
    ["Programming", "Stack: frames/locals; heap: dynamic objects.", "Stack vs heap", "Heap has return addr only", "Stack is disk", "OSI layers"],
    ["Programming", "Encapsulation hides data behind methods.", "Private+API", "goto", "Paging", "NAT"],
    ["DSA", "Stack LIFO, queue FIFO.", "LIFO/FIFO", "Both FIFO", "Both LIFO", "Both O(n²) ADTs"],
    ["DSA", "BST inorder = sorted keys.", "Inorder sorted", "Random", "Always reverse", "Only level"],
    ["DSA", "Unweighted shortest path: BFS.", "BFS", "DFS always", "Quick Sort", "Binary search graph"],
    ["DSA", "Hash average O(1), worst O(n) with collisions.", "Avg O(1)", "Always n log n", "Always n²", "Worst O(1) guaranteed"],
    ["COA", "PC/IP: next instruction address.", "Next fetch", "Flags only", "ACC only", "Cylinder"],
    ["COA", "Immediate addressing: operand in the instruction.", "In instruction", "Memory only", "Disk implied", "URL"],
    ["COA", "Cache hit: found in cache.", "In cache", "Page fault", "Only DMA", "Interrupt"],
    ["COA", "Little-endian: LSB at lowest address.", "LSB low", "MSB low", "Random", "Floats only"],
    ["COA", "DMA: device-memory copy without CPU per byte.", "DMA", "A sort", "A join", "DNS"],
    ["Digital", "NAND/NOR are universal.", "Universal", "XOR only", "Buffer only", "Adder only"],
    ["Digital", "2-input XOR is 1 iff inputs differ.", "Differ", "Always 1", "AND", "Equal"],
    ["Digital", "DFA: finite memory, no unbounded stack.", "No stack", "Needs PDA stack", "Needs TM tape", "SQL"],
    ["Digital", "K-map groups: power-of-two sizes.", "1/2/4/8", "Size 3", "Size 7", "Odd only"],
    ["Networks", "ARP: IPv4 → MAC on a LAN.", "IP to MAC", "MAC to DNS name", "Port to PID", "URL to HTML"],
    ["Networks", "IPv4 TTL decremented by routers to kill loops.", "Hop limit", "Encrypts", "Sets TCP port", "Gzip"],
    ["Networks", "NAT/PAT maps private IP (+port) to public.", "NAT", "MAC hash only", "OSPF", "RAID5"],
    ["Networks", "OSPF is link-state IGP (Dijkstra).", "Link-state", "Same as RIP always", "Application proto", "A NAT type"],
    ["Networks", "BGP is inter-AS path-vector routing.", "EGP/BGP", "LAN switching", "A hash", "8086 ISR"],
    ["Mixed", "GBN retransmits lost frame and later window frames.", "Go-Back-N", "Only one lost SR", "No seq", "UDP only"],
    ["Mixed", "Selective Repeat retransmits only missing frames.", "SR", "Identical Stop-and-Wait", "No ACK", "PHY only"],
    ["Mixed", "2NF removes partial dependence on a composite key.", "Partial dep", "Repeating groups only", "RAID", "DNS"],
    ["Mixed", "3NF removes transitive dependence of non-prime attrs.", "Transitive", "Drops PK", "All redundancy", "Paging"],
    ["Mixed", "WAL writes log before dirty pages.", "Write-ahead", "SELECT first", "DROP first", "Only index"],
    ["Mixed", "C++ virtual functions use a vtable for dynamic dispatch.", "vtable", "Always faster inline", "SQL", "CRC"],
    ["Mixed", "Dangling pointer: points at freed heap.", "Use-after-free", "Always NULL", "Shared_ptr by def", "A candidate key"],
    ["Mixed", "Kruskal: sort edges, Union-Find MST.", "Kruskal", "Dijkstra SSSP", "Binary search", "Quick Sort V"],
    ["Mixed", "B-tree: high fanout for disk/DB indexes.", "B-tree", "CPU regs only", "DNS packet", "CRC"],
    ["Mixed", "CSRF: browser sends cookies on a forged request.", "CSRF", "Only SQLi", "Only ARP", "Paging"],
    ["Mixed", "REST: HTTP verbs on resources, often JSON.", "REST", "SMTP only", "FTP dir", "ICMP"]
  ];
  for (const [topic, q, r, w1, w2, w3] of facts) {
    addChoice("medium", topic, q, r, [w1, w2, w3], r);
  }

  const statuses = [[200, "OK"], [201, "Created"], [204, "No Content"], [301, "Moved Permanently"], [302, "Found"], [304, "Not Modified"], [400, "Bad Request"], [401, "Unauthorized"], [403, "Forbidden"], [404, "Not Found"], [405, "Method Not Allowed"], [409, "Conflict"], [429, "Too Many Requests"], [500, "Internal Server Error"], [502, "Bad Gateway"], [503, "Service Unavailable"], [504, "Gateway Timeout"]];
  for (const [code, meaning] of statuses) {
    addChoice("easy", "Web", `HTTP ${code} meaning?`, meaning, ["A RAID level", "An isolation level", "An 8086 vector"], code + " → " + meaning);
  }
  for (const fn of ["SUM", "AVG", "MIN", "MAX", "COUNT"]) {
    addChoice("easy", "DBMS", `${fn} in SQL is primarily a(n) ______ function.`, "Aggregate", ["DDL-only", "Join type", "Isolation level"], fn + " is aggregate");
  }
  for (let cap = 8; cap <= 128; cap *= 2) {
    addChoice("medium", "Programming", `Circular queue size ${cap} with one wasted slot holds at most?`, cap - 1, [cap, cap + 1, 1], "n−1 to tell full/empty");
  }
  for (let e = 2; e <= 12; e++) {
    addChoice("medium", "OS", `Semaphore empty=${e} initially means free buffer slots = ?`, e, [0, 1, e * 2], "empty counts free slots");
  }

  let n = 0;
  while (items.length < 1000) {
    n++;
    const x = 300 + n;
    addChoice("easy", "Math", `Unique drill ${n}: ${x} mod 19 = ?`, x % 19, [(x + 1) % 19, (x + 2) % 19, 18], `${x}≡${x % 19} (mod 19)`);
    if (n > 2000) break;
  }

  window.SOIT_BANK = { prefix: "qb", mcq: items.slice(0, 1000), written: [] };
})();
