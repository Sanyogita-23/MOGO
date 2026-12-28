
package com.mogo.backend.controller;

import com.mogo.backend.entity.Booking;
import com.mogo.backend.entity.Event;
import com.mogo.backend.repository.BookingRepository;
import com.mogo.backend.repository.EventRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;

    public BookingController(
            BookingRepository bookingRepository,
            EventRepository eventRepository) {

        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
    }

    // Get all bookings
    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    // Get booking by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getBookingById(@PathVariable Long id) {

        return bookingRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.notFound().build());
    }

    // CREATE BOOKING AND DEDUCT AVAILABLE TICKETS
    @PostMapping
    @Transactional
    public ResponseEntity<?> createBooking(
            @RequestBody Booking booking) {

        if (booking.getEventId() == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Event ID is required."));
        }

        if (booking.getTickets() == null ||
                booking.getTickets() <= 0) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please select valid tickets."));
        }

        if (booking.getCustomerName() == null ||
                booking.getCustomerName().isBlank() ||
                booking.getEmail() == null ||
                booking.getEmail().isBlank() ||
                booking.getMobile() == null ||
                booking.getMobile().isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Customer details are required."));
        }

        // Lock the event while processing the booking
        Event event = eventRepository
                .findByIdForUpdate(booking.getEventId())
                .orElse(null);

        if (event == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Event not found."));
        }

        int availableTickets = event.getTickets() == null
                ? 0
                : event.getTickets();

        int requestedTickets = booking.getTickets();

        // Check ticket availability
        if (availableTickets < requestedTickets) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Not enough tickets available. Only "
                                    + availableTickets + " tickets remaining."
                    ));
        }

        // Deduct available tickets
        event.setTickets(availableTickets - requestedTickets);
        eventRepository.save(event);

        // Use the actual event details and price from database
        booking.setEventName(event.getName());
        booking.setTotal(event.getPrice() * requestedTickets);
        booking.setStatus("Confirmed");

        Booking savedBooking = bookingRepository.save(booking);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedBooking);
    }

    // CANCEL BOOKING AND RESTORE TICKETS
    @PutMapping("/{id}/cancel")
    @Transactional
    public ResponseEntity<?> cancelBooking(@PathVariable Long id) {

        // Lock booking to prevent duplicate cancellation
        Booking booking = bookingRepository
                .findByIdForUpdate(id)
                .orElse(null);

        if (booking == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Booking not found."));
        }

        // Prevent tickets from being restored twice
        if ("Cancelled".equalsIgnoreCase(booking.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Booking is already cancelled."));
        }

        // Restore event tickets for bookings linked to an event
        if (booking.getEventId() != null) {

            Event event = eventRepository
                    .findByIdForUpdate(booking.getEventId())
                    .orElse(null);

            if (event == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Associated event not found."));
            }

            int availableTickets = event.getTickets() == null
                    ? 0
                    : event.getTickets();

            event.setTickets(
                    availableTickets + booking.getTickets()
            );

            eventRepository.save(event);
        }

        booking.setStatus("Cancelled");

        Booking updatedBooking = bookingRepository.save(booking);

        return ResponseEntity.ok(updatedBooking);
    }

    // DELETE BOOKING AND RESTORE TICKETS
    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> deleteBooking(@PathVariable Long id) {

        Booking booking = bookingRepository
                .findByIdForUpdate(id)
                .orElse(null);

        if (booking == null) {
            return ResponseEntity.notFound().build();
        }

        // Restore tickets if the booking was not already cancelled
        if (!"Cancelled".equalsIgnoreCase(booking.getStatus())
                && booking.getEventId() != null) {

            Event event = eventRepository
                    .findByIdForUpdate(booking.getEventId())
                    .orElse(null);

            if (event == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Associated event not found."));
            }

            int availableTickets = event.getTickets() == null
                    ? 0
                    : event.getTickets();

            event.setTickets(
                    availableTickets + booking.getTickets()
            );

            eventRepository.save(event);
        }

        bookingRepository.delete(booking);

        return ResponseEntity.ok(
                Map.of("message", "Booking deleted successfully!")
        );
    }
}
