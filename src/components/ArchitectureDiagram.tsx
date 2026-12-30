import React from 'react';
import type { DiagramId } from '../types/course';

interface ArchitectureDiagramProps {
  id: DiagramId;
}

const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  fill?: string;
  stroke?: string;
}> = ({ x, y, w, h, title, sub, fill = 'var(--bg-card)', stroke = 'var(--accent-strong)' }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} stroke={stroke} strokeWidth={1.5} />
    <text
      x={x + w / 2}
      y={sub ? y + h / 2 - 4 : y + h / 2 + 4}
      textAnchor="middle"
      fontSize={12.5}
      fontWeight={600}
      fill="var(--text-primary)"
      fontFamily="Inter, sans-serif"
    >
      {title}
    </text>
    {sub && (
      <text
        x={x + w / 2}
        y={y + h / 2 + 13}
        textAnchor="middle"
        fontSize={10.2}
        fill="var(--text-secondary)"
        fontFamily="Inter, sans-serif"
      >
        {sub}
      </text>
    )}
  </g>
);

const Arrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
  dashed?: boolean;
}> = ({ x1, y1, x2, y2, label, dashed }) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="var(--text-secondary)"
        strokeWidth={1.5}
        strokeDasharray={dashed ? '5 4' : undefined}
        markerEnd="url(#sage-arrow)"
      />
      {label && (
        <g>
          <rect
            x={mx - label.length * 3.1 - 5}
            y={my - 9}
            width={label.length * 6.2 + 10}
            height={16}
            rx={4}
            fill="var(--bg-main)"
          />
          <text
            x={mx}
            y={my + 2.5}
            textAnchor="middle"
            fontSize={9.6}
            fontWeight={600}
            fill="var(--accent-strong)"
            fontFamily="Inter, sans-serif"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({ id }) => {
  const renderContent = () => {
    switch (id) {
      case 'five-vs':
        return (
          <svg viewBox="0 0 760 215" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            <rect x={16} y={14} width={728} height={188} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              The 5 V's of Big Data
            </text>
            <Box x={36} y={62} w={128} h={108} title="1. Volume" sub="Scale (TB / PB / ZB)" fill="var(--soft-highlight)" />
            <Box x={176} y={62} w={128} h={108} title="2. Velocity" sub="Speed & Streams" fill="var(--bg-card)" />
            <Box x={316} y={62} w={128} h={108} title="3. Variety" sub="Structured to Media" fill="var(--soft-highlight)" />
            <Box x={456} y={62} w={128} h={108} title="4. Veracity" sub="Trust & Quality" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Box x={596} y={62} w={128} h={108} title="5. Value" sub="Actionable Insight" fill="var(--soft-highlight)" />
            <Arrow x1={164} y1={116} x2={176} y2={116} />
            <Arrow x1={304} y1={116} x2={316} y2={116} />
            <Arrow x1={444} y1={116} x2={456} y2={116} />
            <Arrow x1={584} y1={116} x2={596} y2={116} />
          </svg>
        );

      case 'hadoop-ecosystem':
        return (
          <svg viewBox="0 0 760 280" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <rect x={16} y={14} width={728} height={252} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              Apache Hadoop Core &amp; Ecosystem Stack
            </text>
            <Box x={44} y={54} w={162} h={56} title="Apache Hive" sub="SQL-like Warehouse (Unit IV)" fill="var(--soft-highlight)" />
            <Box x={218} y={54} w={162} h={56} title="Apache HBase" sub="Wide-Column NoSQL (Unit V)" fill="var(--soft-highlight)" />
            <Box x={392} y={54} w={162} h={56} title="Apache Pig (PYQ)" sub="Dataflow Scripting" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Box x={566} y={54} w={150} h={56} title="Spark / Mahout" sub="Analytics & ML" fill="var(--bg-card)" />

            <Box x={44} y={128} w={330} h={54} title="MapReduce Processing" sub="Distributed Batch (Mapper / Shuffle / Reducer)" fill="var(--bg-card)" />
            <Box x={388} y={128} w={328} h={54} title="YARN (Resource Manager)" sub="Cluster Scheduling & Containers" fill="var(--bg-card)" />

            <Box x={44} y={198} w={480} h={52} title="HDFS — Hadoop Distributed File System" sub="Replicated Block Storage (NameNode + DataNodes)" fill="var(--soft-highlight)" />
            <Box x={538} y={198} w={178} h={52} title="Hadoop Common" sub="Java Libraries & Utilities" fill="var(--bg-secondary)" />
          </svg>
        );

      case 'hadoop-v1-vs-yarn':
        return (
          <svg viewBox="0 0 760 280" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            {/* Left: MRv1 */}
            <rect x={16} y={14} width={348} height={252} rx={12} fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <text x={190} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--terracotta-text)">
              Hadoop 1.x (Legacy MRv1)
            </text>
            <Box x={86} y={58} w={208} h={50} title="JobTracker" sub="Single master: Resources + Jobs" stroke="var(--terracotta)" />
            <Box x={40} y={142} w={140} h={52} title="TaskTracker 1" sub="Fixed Map/Reduce Slots" stroke="var(--terracotta)" />
            <Box x={200} y={142} w={140} h={52} title="TaskTracker 2" sub="Fixed Map/Reduce Slots" stroke="var(--terracotta)" />
            <Box x={40} y={208} w={300} h={40} title="HDFS (NameNode + DataNodes)" stroke="var(--terracotta)" />
            <Arrow x1={150} y1={108} x2={110} y2={142} />
            <Arrow x1={230} y1={108} x2={270} y2={142} />

            {/* Right: YARN / MRv2 */}
            <rect x={392} y={14} width={352} height={252} rx={12} fill="var(--soft-highlight)" stroke="var(--accent-strong)" />
            <text x={568} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              Hadoop 2.x / 3.x (YARN / MRv2)
            </text>
            <Box x={462} y={56} w={212} h={46} title="ResourceManager (RM)" sub="Cluster-wide Allocation Only" />
            <Box x={414} y={128} w={148} h={64} title="NodeManager 1" sub="AppMaster + Containers" />
            <Box x={578} y={128} w={148} h={64} title="NodeManager 2" sub="Map / Reduce / Spark" />
            <Box x={414} y={208} w={312} h={40} title="HDFS (HA NameNodes + DataNodes)" />
            <Arrow x1={528} y1={102} x2={488} y2={128} label="alloc" />
            <Arrow x1={608} y1={102} x2={652} y2={128} label="alloc" />
          </svg>
        );

      case 'hdfs-architecture':
        return (
          <svg viewBox="0 0 760 290" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            <rect x={16} y={14} width={728} height={262} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              HDFS Master–Worker Architecture &amp; Block Replication (RF = 3)
            </text>
            <Box x={36} y={64} w={140} h={58} title="HDFS Client" sub="Reads / Writes" fill="var(--bg-card)" />
            <Box x={260} y={56} w={215} h={68} title="NameNode (Master)" sub="Metadata, FSImage, EditLog" fill="var(--soft-highlight)" />
            <Box x={548} y={62} w={172} h={56} title="Secondary NameNode" sub="Checkpointing Helper" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Arrow x1={176} y1={90} x2={260} y2={90} label="metadata" />
            <Arrow x1={548} y1={90} x2={475} y2={90} label="merge" dashed />

            {/* Rack 1 & Rack 2 */}
            <rect x={36} y={158} width={334} height={104} rx={10} fill="var(--bg-secondary)" stroke="var(--border-strong)" />
            <text x={203} y={175} textAnchor="middle" fontSize={10.8} fontWeight={700} fill="var(--text-secondary)">RACK 1</text>
            <Box x={52} y={184} w={142} h={64} title="DataNode 1" sub="Blocks: B1, B2" />
            <Box x={212} y={184} w={142} h={64} title="DataNode 2" sub="Blocks: B1, B3" />

            <rect x={392} y={158} width={330} height={104} rx={10} fill="var(--bg-secondary)" stroke="var(--border-strong)" />
            <text x={557} y={175} textAnchor="middle" fontSize={10.8} fontWeight={700} fill="var(--text-secondary)">RACK 2 (Rack-Aware)</text>
            <Box x={408} y={184} w={142} h={64} title="DataNode 3" sub="Blocks: B1, B2, B3" />
            <Box x={566} y={184} w={142} h={64} title="DataNode 4" sub="Blocks: B2, B3" />

            <Arrow x1={320} y1={124} x2={123} y2={184} label="heartbeat" dashed />
            <Arrow x1={365} y1={124} x2={283} y2={184} dashed />
            <Arrow x1={405} y1={124} x2={479} y2={184} label="block report" dashed />
            <Arrow x1={435} y1={124} x2={637} y2={184} dashed />
          </svg>
        );

      case 'hdfs-read-write':
        return (
          <svg viewBox="0 0 760 245" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            <rect x={16} y={14} width={728} height={216} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              HDFS Write Pipeline (Pipelined Replication)
            </text>
            <Box x={34} y={62} w={132} h={52} title="1. Client" sub="create() &amp; write" />
            <Box x={34} y={148} w={132} h={52} title="NameNode" sub="Returns DN list" fill="var(--soft-highlight)" />
            <Box x={238} y={88} w={138} h={64} title="DataNode A" sub="Writes packet 1" />
            <Box x={418} y={88} w={138} h={64} title="DataNode B" sub="Writes replica 2" />
            <Box x={598} y={88} w={128} h={64} title="DataNode C" sub="Writes replica 3" />
            <Arrow x1={100} y1={114} x2={100} y2={148} label="1. ask" />
            <Arrow x1={166} y1={88} x2={238} y2={108} label="2. stream" />
            <Arrow x1={376} y1={112} x2={418} y2={112} label="fwd" />
            <Arrow x1={556} y1={112} x2={598} y2={112} label="fwd" />
            <Arrow x1={598} y1={138} x2={556} y2={138} label="ACK" dashed />
            <Arrow x1={418} y1={138} x2={376} y2={138} label="ACK" dashed />
            <Arrow x1={238} y1={138} x2={166} y2={102} label="ACK" dashed />
            <text x={380} y={194} textAnchor="middle" fontSize={10.8} fill="var(--text-secondary)">
              For Reads: Client fetches block locations from NameNode, then reads directly from the nearest DataNode.
            </text>
          </svg>
        );

      case 'mapreduce-pipeline':
        return (
          <svg viewBox="0 0 760 220" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            <rect x={16} y={14} width={728} height={192} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              End-to-End MapReduce Execution Pipeline
            </text>
            <Box x={28} y={66} w={96} h={76} title="Input" sub="Splits + RecRdr" fill="var(--soft-highlight)" />
            <Box x={144} y={66} w={98} h={76} title="Mapper" sub="(K1,V1)->(K2,V2)" />
            <Box x={262} y={66} w={98} h={76} title="Combiner" sub="Local Agg (opt)" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Box x={380} y={66} w={118} h={76} title="Shuffle &amp; Sort" sub="Partition + Group" fill="var(--bg-secondary)" />
            <Box x={518} y={66} w={100} h={76} title="Reducer" sub="(K2,[V2])->(K3,V3)" />
            <Box x={638} y={66} w={94} h={76} title="Output" sub="part-r-00000" fill="var(--soft-highlight)" />
            <Arrow x1={124} y1={104} x2={144} y2={104} />
            <Arrow x1={242} y1={104} x2={262} y2={104} />
            <Arrow x1={360} y1={104} x2={380} y2={104} />
            <Arrow x1={498} y1={104} x2={518} y2={104} />
            <Arrow x1={618} y1={104} x2={638} y2={104} />
            <text x={380} y={176} textAnchor="middle" fontSize={11.5} fill="var(--text-secondary)">
              Example Word Count: &ldquo;big data big&rdquo; -&gt; Map: (big,1),(data,1),(big,1) -&gt; Shuffle: (big,[1,1]),(data,[1]) -&gt; Reduce: (big,2),(data,1)
            </text>
          </svg>
        );

      case 'yarn-workflow':
        return (
          <svg viewBox="0 0 760 250" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            <rect x={16} y={14} width={728} height={222} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              YARN Application Execution Workflow
            </text>
            <Box x={34} y={88} w={118} h={58} title="Client" sub="Submits job JAR" />
            <Box x={210} y={62} w={180} h={64} title="ResourceManager" sub="Scheduler + AppsManager" fill="var(--soft-highlight)" />
            <Box x={450} y={62} w={272} h={72} title="NodeManager 1" sub="Container 0: ApplicationMaster (AM)" />
            <Box x={450} y={150} w={272} h={68} title="NodeManager 2 / 3" sub="Task Containers: Map &amp; Reduce" />
            <Arrow x1={152} y1={106} x2={210} y2={94} label="1. submit" />
            <Arrow x1={390} y1={90} x2={450} y2={90} label="2. launch AM" />
            <Arrow x1={450} y1={116} x2={390} y2={116} label="3. req" dashed />
            <Arrow x1={586} y1={134} x2={586} y2={150} label="4. run tasks" />
          </svg>
        );

      case 'hive-architecture':
        return (
          <svg viewBox="0 0 760 270" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            <rect x={16} y={14} width={728} height={242} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              Apache Hive Architecture
            </text>
            <Box x={36} y={66} w={138} h={52} title="CLI / Beeline" sub="JDBC / ODBC / UI" />
            <Box x={228} y={56} w={156} h={68} title="Driver" sub="Session &amp; Lifecycle" fill="var(--soft-highlight)" />
            <Box x={428} y={56} w={156} h={68} title="Compiler" sub="Parse, Plan, Optimize" />
            <Box x={614} y={56} w={110} h={68} title="Exec Engine" sub="MR / Tez / Spark" />
            <Box x={228} y={168} w={230} h={62} title="Metastore (RDBMS)" sub="Schemas, Partitions, Locations" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Box x={494} y={168} w={230} h={62} title="HDFS Storage" sub="Actual Table Data Files" fill="var(--soft-highlight)" />
            <Arrow x1={174} y1={92} x2={228} y2={92} label="HiveQL" />
            <Arrow x1={384} y1={90} x2={428} y2={90} />
            <Arrow x1={584} y1={90} x2={614} y2={90} />
            <Arrow x1={506} y1={124} x2={343} y2={168} label="schema" dashed />
            <Arrow x1={669} y1={124} x2={609} y2={168} label="read/write" />
          </svg>
        );

      case 'hive-partition-bucket':
        return (
          <svg viewBox="0 0 760 235" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <rect x={16} y={14} width={352} height={206} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={192} y={38} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--accent-strong)">
              Partitioning (Directories)
            </text>
            <Box x={86} y={54} w={212} h={36} title="/warehouse/student_marks/" fill="var(--soft-highlight)" />
            <Box x={36} y={114} w={98} h={50} title="section=A/" sub="file_a" />
            <Box x={144} y={114} w={98} h={50} title="section=B/" sub="file_b" />
            <Box x={252} y={114} w={98} h={50} title="section=C/" sub="file_c" />
            <text x={192} y={196} textAnchor="middle" fontSize={10.8} fill="var(--text-secondary)">
              Low-cardinality columns; enables partition pruning
            </text>

            <rect x={392} y={14} width={352} height={206} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={568} y={38} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--accent-strong)">
              Bucketing (Hash-Based Files)
            </text>
            <Box x={450} y={54} w={236} h={36} title="hash(emp_id) % 4" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Box x={410} y={114} w={74} h={50} title="000000_0" sub="B0" />
            <Box x={492} y={114} w={74} h={50} title="000001_0" sub="B1" />
            <Box x={574} y={114} w={74} h={50} title="000002_0" sub="B2" />
            <Box x={656} y={114} w={74} h={50} title="000003_0" sub="B3" />
            <text x={568} y={196} textAnchor="middle" fontSize={10.8} fill="var(--text-secondary)">
              Fixed number of buckets; even data distribution
            </text>
          </svg>
        );

      case 'hbase-architecture':
        return (
          <svg viewBox="0 0 760 280" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            <rect x={16} y={14} width={728} height={252} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              Apache HBase Architecture (Read &amp; Write Components)
            </text>
            <Box x={42} y={56} w={154} h={54} title="HBase Client" sub="Shell / Java API" />
            <Box x={286} y={54} w={180} h={56} title="HMaster" sub="DDL, Region Assignment" fill="var(--soft-highlight)" />
            <Box x={548} y={54} w={172} h={56} title="ZooKeeper" sub="Coordination &amp; hbase:meta" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Box x={42} y={136} w={420} h={70} title="RegionServer 1" sub="Regions | BlockCache (reads) | MemStore (writes)" />
            <Box x={482} y={136} w={238} h={70} title="RegionServer 2" sub="Regions | MemStore | WAL" />
            <Box x={42} y={218} w={678} h={34} title="HDFS Storage Layer — HFiles (immutable) + Write-Ahead Log (WAL)" fill="var(--soft-highlight)" />
            <Arrow x1={196} y1={82} x2={286} y2={82} label="DDL" />
            <Arrow x1={466} y1={82} x2={548} y2={82} dashed />
            <Arrow x1={118} y1={110} x2={118} y2={136} label="R/W" />
            <Arrow x1={376} y1={110} x2={300} y2={136} dashed />
          </svg>
        );

      case 'hbase-data-model':
        return (
          <svg viewBox="0 0 760 190" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <rect x={16} y={14} width={728} height={162} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              HBase 4D Sparse Map: (Table, Row Key, Column Family:Qualifier, Timestamp) -&gt; Value
            </text>
            <Box x={36} y={64} w={118} h={66} title="Row Key" sub="e.g. '101' (sorted)" fill="var(--soft-highlight)" />
            <Box x={172} y={64} w={180} h={66} title="Column Family: subjects" sub="subject1, subject2, subject3" />
            <Box x={370} y={64} w={162} h={66} title="Column Family: address" sub="city, state" />
            <Box x={550} y={64} w={172} h={66} title="Timestamp &amp; Versions" sub="t1 -> old, t2 -> latest" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <text x={380} y={156} textAnchor="middle" fontSize={11.2} fill="var(--text-secondary)">
              Missing columns occupy zero disk space (sparse storage). Column families are defined upfront; qualifiers are added dynamically.
            </text>
          </svg>
        );

      case 'cassandra-ring':
        return (
          <svg viewBox="0 0 760 260" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <rect x={16} y={14} width={728} height={232} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              Cassandra Peer-to-Peer Token Ring &amp; Gossip Protocol (No Single Master)
            </text>
            <circle cx={260} cy={142} r={80} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeDasharray="6 4" />
            <circle cx={260} cy={62} r={24} fill="var(--soft-highlight)" stroke="var(--accent-strong)" strokeWidth={1.6} />
            <text x={260} y={66} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">N1</text>
            <circle cx={340} cy={142} r={24} fill="var(--bg-card)" stroke="var(--accent-strong)" strokeWidth={1.6} />
            <text x={340} y={146} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">N2</text>
            <circle cx={260} cy={222} r={24} fill="var(--soft-highlight)" stroke="var(--accent-strong)" strokeWidth={1.6} />
            <text x={260} y={226} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">N3</text>
            <circle cx={180} cy={142} r={24} fill="var(--bg-card)" stroke="var(--accent-strong)" strokeWidth={1.6} />
            <text x={180} y={146} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">N4</text>
            <text x={260} y={146} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--accent-strong)">Gossip</text>

            <Box x={432} y={64} w={278} h={50} title="Any Node = Coordinator" sub="No single point of failure (SPOF)" fill="var(--soft-highlight)" />
            <Box x={432} y={126} w={278} h={50} title="Consistent Hashing &amp; VNodes" sub="Partition key hashed to token range" />
            <Box x={432} y={188} w={278} h={46} title="RF Replication" sub="Replicas placed clockwise across nodes/racks" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
          </svg>
        );

      case 'cassandra-read-write':
        return (
          <svg viewBox="0 0 760 230" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <defs>
              <marker id="sage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-secondary)" />
              </marker>
            </defs>
            <rect x={16} y={14} width={728} height={202} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              Cassandra Write Path (Fast Append-Only)
            </text>
            <Box x={32} y={76} w={110} h={62} title="Client" sub="INSERT / UPDATE" />
            <Box x={166} y={76} w={122} h={62} title="Coordinator" sub="Routes to replicas" fill="var(--soft-highlight)" />
            <Box x={316} y={54} w={132} h={50} title="Commit Log" sub="Disk durability" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Box x={316} y={120} w={132} h={50} title="Memtable" sub="In-memory sorted" />
            <Box x={482} y={84} w={126} h={62} title="SSTable" sub="Immutable disk file" fill="var(--soft-highlight)" />
            <Box x={630} y={84} w={96} h={62} title="Compaction" sub="Merge &amp; clean" fill="var(--bg-secondary)" />
            <Arrow x1={142} y1={107} x2={166} y2={107} />
            <Arrow x1={288} y1={96} x2={316} y2={79} />
            <Arrow x1={288} y1={118} x2={316} y2={145} />
            <Arrow x1={448} y1={145} x2={482} y2={116} label="flush" />
            <Arrow x1={608} y1={115} x2={630} y2={115} />
            <text x={380} y={196} textAnchor="middle" fontSize={11.2} fill="var(--text-secondary)">
              Read Path checks: Memtable + Row Cache + Bloom Filter -&gt; Partition Summary/Index -&gt; SSTables -&gt; Reconcile latest timestamp.
            </text>
          </svg>
        );

      case 'cassandra-partitioning':
        return (
          <svg viewBox="0 0 760 205" width="100%" style={{ maxWidth: 760, display: 'block', margin: '0 auto' }}>
            <rect x={16} y={14} width={728} height={176} rx={12} fill="var(--bg-elevated)" stroke="var(--border)" />
            <text x={380} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-strong)">
              Composite Primary Key: PRIMARY KEY ((student_id), borrow_date, book_id)
            </text>
            <Box x={36} y={64} w={218} h={72} title="Partition Key: student_id" sub="Determines WHICH NODE holds data" fill="var(--soft-highlight)" />
            <Box x={274} y={64} w={236} h={72} title="Clustering: borrow_date DESC" sub="Sorts rows INSIDE that partition" fill="var(--terracotta-bg)" stroke="var(--terracotta)" />
            <Box x={530} y={64} w={194} h={72} title="Tie-breaker + Columns" sub="book_id | return_date | dept" />
            <text x={380} y={166} textAnchor="middle" fontSize={11.4} fill="var(--text-secondary)">
              Single-partition query: SELECT * FROM borrowing WHERE student_id = 'S101' LIMIT 3; (reads newest 3 directly from disk)
            </text>
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        margin: '1rem 0',
        padding: '0.7rem',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        overflowX: 'auto',
      }}
    >
      {renderContent()}
    </div>
  );
};
