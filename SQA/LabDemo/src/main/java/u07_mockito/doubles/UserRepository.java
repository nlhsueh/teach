package u07_mockito.doubles;

/**
 * 使用者資料倉儲介面（供 Fake 記憶體實作示範）
 */
public interface UserRepository {
    void save(String userId, String userName);
    String findNameById(String userId);
    void delete(String userId);
}
