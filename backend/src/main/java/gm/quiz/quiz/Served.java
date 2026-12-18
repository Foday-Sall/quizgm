package gm.quiz.quiz;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PostLoad;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import java.io.Serializable;
import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Persistable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

/** A question served to a player, with their locked first choice and their 50:50 pair. */
@Entity
@Table(name = "served")
public class Served implements Persistable<Served.Key> {

    @Embeddable
    public record Key(Long userId, String kind, Long questionId) implements Serializable {}

    @EmbeddedId
    Key key;
    Integer choice;
    String hint;
    OffsetDateTime servedAt;

    /** New rows are inserted straight away instead of being looked up first. */
    @Transient
    private boolean fresh = true;

    protected Served() {}

    Served(Key key, OffsetDateTime servedAt) {
        this.key = key;
        this.servedAt = servedAt;
    }

    @PostLoad
    void loaded() {
        fresh = false;
    }

    @Override
    public Key getId() {
        return key;
    }

    @Override
    public boolean isNew() {
        return fresh;
    }

    @Transactional
    public interface Repo extends JpaRepository<Served, Key> {

        @Modifying
        @Query("delete from Served s where s.key.userId = :userId and s.key.kind = :kind and s.key.questionId in :ids")
        void forget(long userId, String kind, Collection<Long> ids);

        @Modifying
        @Query("delete from Served s where s.key.userId = :userId and s.servedAt < :before")
        void forgetBefore(long userId, OffsetDateTime before);

        @Query("select s.servedAt from Served s where s.key.userId = :userId order by s.servedAt desc")
        List<OffsetDateTime> newest(long userId, Pageable page);

        @Modifying
        @Query("update Served s set s.choice = :choice where s.key = :key and (s.choice is null or s.choice = :choice)")
        int lockChoice(Key key, int choice);

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("select s from Served s where s.key.userId = :userId and s.key.kind = :kind and s.key.questionId in :ids")
        List<Served> lockAll(long userId, String kind, Collection<Long> ids);
    }
}
