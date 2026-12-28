
package com.mogo.backend.controller;

import com.mogo.backend.entity.Event;
import com.mogo.backend.repository.EventRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "http://localhost:5173")
public class EventController {

    private final EventRepository eventRepository;

    public EventController(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    // Get all events
    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    // Get event by ID
    @GetMapping("/{id}")
    public Event getEventById(@PathVariable Long id) {
        return eventRepository.findById(id).orElse(null);
    }

    // Add new event
    @PostMapping
    public Event addEvent(@RequestBody Event event) {
        return eventRepository.save(event);
    }

    // Update event
    @PutMapping("/{id}")
    public Event updateEvent(@PathVariable Long id, @RequestBody Event event) {
        return eventRepository.findById(id).map(existingEvent -> {

            existingEvent.setName(event.getName());
            existingEvent.setCategory(event.getCategory());
            existingEvent.setCity(event.getCity());
            existingEvent.setDate(event.getDate());
            existingEvent.setPrice(event.getPrice());
            existingEvent.setTickets(event.getTickets());

            // Save event image URL
            existingEvent.setImageUrl(event.getImageUrl());

            return eventRepository.save(existingEvent);

        }).orElse(null);
    }

    // Delete event
    @DeleteMapping("/{id}")
    public String deleteEvent(@PathVariable Long id) {
        if (eventRepository.existsById(id)) {
            eventRepository.deleteById(id);
            return "Event deleted successfully!";
        }

        return "Event not found!";
    }
}
