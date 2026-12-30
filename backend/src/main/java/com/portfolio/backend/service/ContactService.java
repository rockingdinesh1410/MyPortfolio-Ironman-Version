package com.portfolio.backend.service;

import com.portfolio.backend.exception.ResourceNotFoundException;
import com.portfolio.backend.model.ContactMessage;
import com.portfolio.backend.repository.ContactMessageRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ContactService {

    private final ContactMessageRepository repository;

    public ContactService(ContactMessageRepository repository) {
        this.repository = repository;
    }

    public ContactMessage saveMessage(ContactMessage request) {
        ContactMessage message = new ContactMessage();
        message.setName(request.getName().trim());
        message.setEmail(request.getEmail().trim());
        message.setSubject(request.getSubject().trim());
        message.setMessage(request.getMessage().trim());
        message.setRead(false);
        return repository.save(message);
    }

    public List<ContactMessage> getAllMessages() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    public ContactMessage getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact message not found with id: " + id));
    }

    public ContactMessage setReadStatus(Long id, boolean read) {
        ContactMessage msg = getById(id);
        msg.setRead(read);
        return repository.save(msg);
    }

    public void deleteMessage(Long id) {
        ContactMessage msg = getById(id);
        repository.delete(msg);
    }

    public long countAll() {
        return repository.count();
    }

    public long countUnread() {
        return repository.countByReadFalse();
    }
}
