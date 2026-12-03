package u07_mockito.doubles;

/**
 * 稽核日誌介面（供 Dummy 與 Spy 測試替身示範）
 */
public interface AuditLogger {
    void log(String message);
}
