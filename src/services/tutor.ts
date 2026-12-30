export interface TutorResponse {
  text: string;
  source: 'gemini' | 'local-offline';
  model?: string;
}

export async function checkTutorHealth(): Promise<{ available: boolean; model?: string }> {
  try {
    const res = await fetch('/api/tutor/health');
    if (!res.ok) return { available: false };
    return await res.json();
  } catch {
    return { available: false };
  }
}

function buildOfflineGuidance(prompt: string, context?: string): string {
  const q = prompt.toLowerCase();
  const scopeNote =
    q.includes('pig')
      ? 'Scope: Supplementary PYQ-only material (not part of the official INT312 six-unit syllabus).'
      : 'Scope: Official INT312 Syllabus (Big Data Fundamentals).';

  if (q.includes('namenode') && q.includes('datanode')) {
    return `${scopeNote}\n\n**NameNode vs DataNode (Unit II — HDFS)**\n- **NameNode (Master):** Stores *metadata* only — directory tree, permissions, file-to-block mapping, and DataNode locations (in RAM via FSImage + EditLog). It does not store actual file bytes.\n- **DataNode (Worker):** Stores actual data blocks on local disk, serves read/write requests directly to clients, and sends periodic **Heartbeats** (default 3s) and **Block Reports** to the NameNode.\n- **Exam Tip:** If a NameNode fails (without HA), the cluster namespace is inaccessible; if a DataNode fails, replicated blocks on surviving DataNodes keep data available.`;
  }

  if (q.includes('partition') && q.includes('bucket')) {
    return `${scopeNote}\n\n**Hive Partitioning vs Bucketing (Unit IV)**\n- **Partitioning:** Divides a table into separate HDFS **subdirectories** based on discrete column values (e.g., \`section=A\`, \`state=California\`). Best for low-cardinality columns. Enables **partition pruning**.\n- **Bucketing:** Divides data into a fixed number of **files** using \`hash(column) % num_buckets\` via \`CLUSTERED BY (emp_id) INTO 4 BUCKETS\`. Best for high-cardinality columns (like \`emp_id\`) and efficient map-side joins / sampling.\n- **Note:** Both can be combined in one Hive table.`;
  }

  if (q.includes('mapper') || q.includes('reducer')) {
    return `${scopeNote}\n\n**Mapper & Reducer Roles (Unit III — MapReduce)**\n1. **Mapper:** Receives \`(LongWritable byteOffset, Text line)\` and emits intermediate \`(K2, V2)\` pairs via \`context.write()\`. Runs in parallel across InputSplits.\n2. **Shuffle & Sort:** Framework groups all values sharing the same key \`K2\` and delivers \`(K2, Iterable<V2>)\` sorted by key.\n3. **Reducer:** Aggregates each key's value list (sum, count, min/max, filter) and emits final \`(K3, V3)\` written to HDFS \`part-r-00000\`.`;
  }

  if (q.includes('partition key') || q.includes('cassandra')) {
    return `${scopeNote}\n\n**Cassandra Partition Key & Clustering Key (Unit VI)**\n- **Partition Key:** First element of \`PRIMARY KEY\`. Hashed by the partitioner to determine *which node* stores the row (e.g., \`student_id\` or \`course_id\`).\n- **Clustering Column:** Subsequent elements of \`PRIMARY KEY\`. Determines the *sort order within the partition* (e.g., \`CLUSTERING ORDER BY (borrow_date DESC)\`).\n- **Design Rule:** Always model Cassandra tables around your query \`WHERE\` clause so reads hit a single partition instead of using slow \`ALLOW FILTERING\`.`;
  }

  if (q.includes('hdfs')) {
    return `${scopeNote}\n\n**HDFS in Simple Language (Unit II)**\nHDFS (Hadoop Distributed File System) splits very large files into fixed-size **blocks** (default 128 MB in Hadoop 2/3), stores them across many commodity machines (**DataNodes**), and keeps **replicas** (default RF = 3) so data is never lost when a machine fails. The **NameNode** acts as the library catalog tracking where every block lives.\n\n*Try checking Unit II Chapter 2 & 3 for the 25+ annotated HDFS commands and block math.*`;
  }

  if (q.includes('viva')) {
    return `${scopeNote}\n\n**Sample Practical Viva Questions**\n1. Why is the HDFS output directory required not to exist before running a MapReduce job?\n   *Answer:* To prevent accidentally overwriting previous results.\n2. What is the difference between \`put\` and \`copyFromLocal\`?\n   *Answer:* \`copyFromLocal\` strictly accepts local filesystem sources, whereas \`put\` accepts local paths and also stdin (\`-\`).\n3. Why does JobTracker/TaskTracker not exist in Hadoop 3?\n   *Answer:* YARN (MapReduce v2) replaced them with ResourceManager, NodeManager, and per-application ApplicationMaster.\n4. What does TTL mean in HBase?\n   *Answer:* Time To Live (in seconds) — cells older than TTL expire and are dropped during reads/major compaction.\n5. State the Cassandra quorum formula.\n   *Answer:* \`R + W > RF\` for strong consistency across overlapping replica sets.`;
  }

  return `${scopeNote}\n\n**Live Gemini Server Not Connected**\nThe optional server-side Gemini endpoint (\`/api/tutor\`) is currently offline or \`GEMINI_API_KEY\` is not set in \`.env\`. All core learning hub content works completely offline!\n\nTo enable live AI tutoring:\n1. Copy \`.env.example\` to \`.env\` and add your \`GEMINI_API_KEY\`.\n2. Run \`npm run server\` in a separate terminal (port 8787).\n\n${context ? `**Your active context:** ${context}\n\n` : ''}In the meantime, try asking about **HDFS**, **NameNode vs DataNode**, **Mapper/Reducer**, **Hive partitioning vs bucketing**, **Cassandra partition key**, or **viva questions** for instant syllabus-grounded reference answers, or use Global Search (\`Ctrl+K\`).`;
}

export async function askTutor(prompt: string, context?: string): Promise<TutorResponse> {
  try {
    const res = await fetch('/api/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, context }),
    });
    if (!res.ok) {
      return {
        text: buildOfflineGuidance(prompt, context),
        source: 'local-offline',
      };
    }
    const data = await res.json();
    if (!data?.text) {
      return {
        text: buildOfflineGuidance(prompt, context),
        source: 'local-offline',
      };
    }
    return {
      text: data.text,
      source: 'gemini',
      model: data.model,
    };
  } catch {
    return {
      text: buildOfflineGuidance(prompt, context),
      source: 'local-offline',
    };
  }
}
