import java.io.IOException;
import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.hbase.HBaseConfiguration;
import org.apache.hadoop.hbase.TableName;
import org.apache.hadoop.hbase.client.Admin;
import org.apache.hadoop.hbase.client.ColumnFamilyDescriptorBuilder;
import org.apache.hadoop.hbase.client.Connection;
import org.apache.hadoop.hbase.client.ConnectionFactory;
import org.apache.hadoop.hbase.client.TableDescriptor;
import org.apache.hadoop.hbase.client.TableDescriptorBuilder;
import org.apache.hadoop.hbase.util.Bytes;

public class CreateHBaseTableABC {
    public static void main(String[] args) throws IOException {
        Configuration config = HBaseConfiguration.create();
        // Set ZooKeeper quorum if connecting remotely:
        // config.set("hbase.zookeeper.quorum", "localhost");

        try (Connection connection = ConnectionFactory.createConnection(config);
             Admin admin = connection.getAdmin()) {

            TableName tableName = TableName.valueOf("ABC");
            if (admin.tableExists(tableName)) {
                System.out.println("Table ABC already exists.");
                return;
            }

            TableDescriptor tableDesc = TableDescriptorBuilder.newBuilder(tableName)
                .setColumnFamily(ColumnFamilyDescriptorBuilder.of(Bytes.toBytes("cf1")))
                .setColumnFamily(ColumnFamilyDescriptorBuilder.of(Bytes.toBytes("cf2")))
                .build();

            admin.createTable(tableDesc);
            System.out.println("Table ABC created successfully with column families cf1 and cf2.");
        }
    }
}