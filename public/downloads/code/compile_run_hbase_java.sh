javac -cp "$(hbase classpath)" CreateHBaseTableABC.java
java -cp ".:$(hbase classpath)" CreateHBaseTableABC
# Verify inside hbase shell: describe 'ABC'