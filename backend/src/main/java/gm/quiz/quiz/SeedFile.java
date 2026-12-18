package gm.quiz.quiz;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.springframework.data.jpa.repository.JpaRepository;

/** A bundled paper file already imported, by content hash. */
@Entity
@Table(name = "seed_files")
public class SeedFile {

    @Id
    String name;
    String hash;

    protected SeedFile() {}

    SeedFile(String name, String hash) {
        this.name = name;
        this.hash = hash;
    }

    public interface Repo extends JpaRepository<SeedFile, String> {}
}
