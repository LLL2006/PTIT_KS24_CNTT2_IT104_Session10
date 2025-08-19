"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// ======== Lớp Passenger (Hành khách) =========
class Passenger {
    name;
    passportNumber;
    static counter = 1;
    passengerId;
    constructor(name, passportNumber) {
        this.name = name;
        this.passportNumber = passportNumber;
        this.passengerId = Passenger.counter++;
    }
    getDetails() {
        return `ID: ${this.passengerId}, Tên: ${this.name}, Số hộ chiếu: ${this.passportNumber}`;
    }
}
// ======== Lớp Flight (Abstract Class - Chuyến bay) =========
class Flight {
    flightNumber;
    origin;
    destination;
    departureTime;
    capacity;
    bookedSeats = 0;
    constructor(flightNumber, origin, destination, departureTime, capacity) {
        this.flightNumber = flightNumber;
        this.origin = origin;
        this.destination = destination;
        this.departureTime = departureTime;
        this.capacity = capacity;
    }
    bookSeat() {
        if (!this.isFull()) {
            this.bookedSeats++;
        }
    }
    isFull() {
        return this.bookedSeats >= this.capacity;
    }
    getDetails() {
        const departureStr = this.departureTime.toLocaleString('vi-VN');
        return `Số hiệu: ${this.flightNumber}, ${this.origin} → ${this.destination}, Khởi hành: ${departureStr}, Ghế: ${this.bookedSeats}/${this.capacity}`;
    }
}
// ======== Lớp DomesticFlight (Chuyến bay nội địa) =========
class DomesticFlight extends Flight {
    calculateBaggageFee(weight) {
        return weight * 50000; // 50,000 VND/kg
    }
    getFlightType() {
        return "Nội địa";
    }
    getTicketPrice() {
        return 1500000; // 1,500,000 VND
    }
}
// ======== Lớp InternationalFlight (Chuyến bay quốc tế) =========
class InternationalFlight extends Flight {
    calculateBaggageFee(weight) {
        return weight * 10 * 25000; // 10 USD/kg = 250,000 VND/kg (giả sử 1 USD = 25,000 VND)
    }
    getFlightType() {
        return "Quốc tế";
    }
    getTicketPrice() {
        return 15000000; // 15,000,000 VND
    }
}
// ======== Lớp Booking (Giao dịch đặt vé) =========
class Booking {
    passenger;
    flight;
    numberOfTickets;
    static counter = 1;
    bookingId;
    totalCost;
    constructor(passenger, flight, numberOfTickets) {
        this.passenger = passenger;
        this.flight = flight;
        this.numberOfTickets = numberOfTickets;
        this.bookingId = Booking.counter++;
        // Tính tổng chi phí (chỉ tính tiền vé, không tính hành lý)
        this.totalCost = flight.getTicketPrice() * numberOfTickets;
    }
    getBookingDetails() {
        return `ID đặt vé: ${this.bookingId}, Hành khách: ${this.passenger.name}, Chuyến bay: ${this.flight.flightNumber}, Số vé: ${this.numberOfTickets}, Tổng tiền: ${this.totalCost.toLocaleString()}đ`;
    }
}
// ======== Lớp GenericRepository<T> (Kho chứa dữ liệu chung) =========
class GenericRepository {
    items = [];
    add(item) {
        this.items.push(item);
    }
    getAll() {
        return this.items;
    }
    find(predicate) {
        return this.items.find(predicate);
    }
    findIndex(predicate) {
        return this.items.findIndex(predicate);
    }
    remove(predicate) {
        const index = this.findIndex(predicate);
        if (index !== -1) {
            this.items.splice(index, 1);
        }
    }
}
// ======== Lớp AirlineManager (Quản lý hãng hàng không) =========
class AirlineManager {
    flightRepo = new GenericRepository();
    passengerRepo = new GenericRepository();
    bookingRepo = new GenericRepository();
    addFlight(flight) {
        this.flightRepo.add(flight);
        console.log(`Thêm chuyến bay ${flight.flightNumber} thành công!`);
    }
    addPassenger(name, passportNumber) {
        const passenger = new Passenger(name, passportNumber);
        this.passengerRepo.add(passenger);
        console.log(`Thêm hành khách thành công! ID: ${passenger.passengerId}`);
    }
    createBooking(passengerId, flightNumber, numberOfTickets) {
        const passenger = this.passengerRepo.find(p => p.passengerId === passengerId);
        if (!passenger) {
            console.log("Không tìm thấy hành khách!");
            return null;
        }
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!flight) {
            console.log("Không tìm thấy chuyến bay!");
            return null;
        }
        if (flight.bookedSeats + numberOfTickets > flight.capacity) {
            console.log("Không đủ chỗ trống!");
            return null;
        }
        // Đặt ghế
        for (let i = 0; i < numberOfTickets; i++) {
            flight.bookSeat();
        }
        const booking = new Booking(passenger, flight, numberOfTickets);
        this.bookingRepo.add(booking);
        console.log("Đặt vé thành công!");
        console.log(booking.getBookingDetails());
        return booking;
    }
    cancelBooking(bookingId) {
        const booking = this.bookingRepo.find(b => b.bookingId === bookingId);
        if (!booking) {
            console.log("Không tìm thấy giao dịch đặt vé!");
            return;
        }
        // Giải phóng ghế
        booking.flight.bookedSeats -= booking.numberOfTickets;
        // Xóa booking
        this.bookingRepo.remove(b => b.bookingId === bookingId);
        console.log(`Hủy đặt vé ${bookingId} thành công!`);
    }
    listAvailableFlights(origin, destination) {
        const availableFlights = this.flightRepo.getAll().filter(flight => flight.origin.toLowerCase() === origin.toLowerCase() &&
            flight.destination.toLowerCase() === destination.toLowerCase() &&
            !flight.isFull());
        if (availableFlights.length === 0) {
            console.log("Không có chuyến bay nào còn chỗ trống!");
            return;
        }
        console.log(`=== CHUYẾN BAY CÒN CHỖ TRỐNG: ${origin} → ${destination} ===`);
        availableFlights.forEach(flight => {
            console.log(flight.getDetails() + ` - Loại: ${flight.getFlightType()}`);
        });
    }
    listBookingsByPassenger(passengerId) {
        const passengerBookings = this.bookingRepo.getAll().filter(booking => booking.passenger.passengerId === passengerId);
        if (passengerBookings.length === 0) {
            console.log("Hành khách chưa đặt vé nào!");
            return;
        }
        console.log(`=== VÉ ĐÃ ĐẶT CỦA HÀNH KHÁCH ID: ${passengerId} ===`);
        passengerBookings.forEach(booking => {
            console.log(booking.getBookingDetails());
        });
    }
    calculateTotalRevenue() {
        return this.bookingRepo.getAll().reduce((total, booking) => total + booking.totalCost, 0);
    }
    countFlightsByType() {
        const flightTypeCount = this.flightRepo.getAll().reduce((acc, flight) => {
            const type = flight.getFlightType();
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {});
        console.log("=== THỐNG KÊ CHUYẾN BAY THEO LOẠI ===");
        Object.entries(flightTypeCount).forEach(([type, count]) => {
            console.log(`${type}: ${count} chuyến`);
        });
    }
    updateFlightTime(flightNumber, newDepartureTime) {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!flight) {
            console.log("Không tìm thấy chuyến bay!");
            return;
        }
        const oldTime = flight.departureTime.toLocaleString('vi-VN');
        flight.departureTime = newDepartureTime;
        const newTime = newDepartureTime.toLocaleString('vi-VN');
        console.log(`Cập nhật giờ bay thành công! ${flightNumber}: ${oldTime} → ${newTime}`);
    }
    getFlightPassengerList(flightNumber) {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!flight) {
            console.log("Không tìm thấy chuyến bay!");
            return;
        }
        const flightBookings = this.bookingRepo.getAll().filter(booking => booking.flight.flightNumber === flightNumber);
        if (flightBookings.length === 0) {
            console.log("Chuyến bay chưa có hành khách nào đặt vé!");
            return;
        }
        console.log(`=== DANH SÁCH HÀNH KHÁCH CHUYẾN BAY ${flightNumber} ===`);
        flightBookings.map(booking => {
            console.log(`${booking.passenger.name} (${booking.passenger.passportNumber}) - ${booking.numberOfTickets} vé`);
            return booking;
        });
    }
    // Phương thức hỗ trợ để hiển thị danh sách
    listAllPassengers() {
        const passengers = this.passengerRepo.getAll();
        if (passengers.length === 0) {
            console.log("Chưa có hành khách nào!");
            return;
        }
        console.log("=== DANH SÁCH HÀNH KHÁCH ===");
        passengers.forEach(passenger => {
            console.log(passenger.getDetails());
        });
    }
    listAllFlights() {
        const flights = this.flightRepo.getAll();
        if (flights.length === 0) {
            console.log("Chưa có chuyến bay nào!");
            return;
        }
        console.log("=== DANH SÁCH TẤT CẢ CHUYẾN BAY ===");
        flights.forEach(flight => {
            console.log(flight.getDetails() + ` - Loại: ${flight.getFlightType()}`);
        });
    }
}
// ======== Chạy chương trình ========
const airlineManager = new AirlineManager();
let choice;
do {
    console.log(`
======== MENU QUẢN LÝ HÃNG HÀNG KHÔNG ========
1. Thêm hành khách mới
2. Thêm chuyến bay mới
3. Tạo giao dịch đặt vé
4. Hủy giao dịch đặt vé
5. Hiển thị chuyến bay còn trống theo tuyến
6. Hiển thị vé đã đặt của hành khách
7. Tính tổng doanh thu
8. Đếm số lượng chuyến bay theo loại
9. Cập nhật giờ bay
10. Xem danh sách hành khách của chuyến bay
11. Hiển thị tất cả hành khách
12. Hiển thị tất cả chuyến bay
13. Thoát chương trình
=============================================
    `);
    choice = parseInt(prompt("Nhập lựa chọn: ") || "0");
    switch (choice) {
        case 1: {
            const name = prompt("Tên hành khách: ") || "";
            const passportNumber = prompt("Số hộ chiếu: ") || "";
            airlineManager.addPassenger(name, passportNumber);
            break;
        }
        case 2: {
            const flightNumber = prompt("Số hiệu chuyến bay: ") || "";
            const origin = prompt("Nơi đi: ") || "";
            const destination = prompt("Nơi đến: ") || "";
            const departureTimeStr = prompt("Thời gian khởi hành (dd/mm/yyyy hh:mm): ") || "";
            const capacity = parseInt(prompt("Sức chứa: ") || "0");
            const flightType = parseInt(prompt("Loại chuyến bay (1. Nội địa, 2. Quốc tế): ") || "0");
            // Parse datetime với validation
            const parts = departureTimeStr.split(" ");
            if (parts.length < 1) {
                console.log("Định dạng thời gian không hợp lệ!");
                break;
            }
            const datePart = parts[0];
            const timePart = parts[1] || "00:00";
            const dateParts = datePart.split("/");
            const timeParts = timePart.split(":");
            if (dateParts.length !== 3 || timeParts.length !== 2) {
                console.log("Định dạng thời gian không hợp lệ! Sử dụng: dd/mm/yyyy hh:mm");
                break;
            }
            const day = parseInt(dateParts[0]);
            const month = parseInt(dateParts[1]);
            const year = parseInt(dateParts[2]);
            const hour = parseInt(timeParts[0]);
            const minute = parseInt(timeParts[1]);
            if (isNaN(day) || isNaN(month) || isNaN(year) || isNaN(hour) || isNaN(minute)) {
                console.log("Thời gian không hợp lệ!");
                break;
            }
            const departureTime = new Date(year, month - 1, day, hour, minute);
            let flight;
            if (flightType === 1) {
                flight = new DomesticFlight(flightNumber, origin, destination, departureTime, capacity);
            }
            else if (flightType === 2) {
                flight = new InternationalFlight(flightNumber, origin, destination, departureTime, capacity);
            }
            else {
                console.log("Loại chuyến bay không hợp lệ!");
                break;
            }
            airlineManager.addFlight(flight);
            break;
        }
        case 3: {
            const passengerId = parseInt(prompt("ID hành khách: ") || "0");
            const flightNumber = prompt("Số hiệu chuyến bay: ") || "";
            const numberOfTickets = parseInt(prompt("Số lượng vé: ") || "0");
            airlineManager.createBooking(passengerId, flightNumber, numberOfTickets);
            break;
        }
        case 4: {
            const bookingId = parseInt(prompt("ID đặt vé cần hủy: ") || "0");
            airlineManager.cancelBooking(bookingId);
            break;
        }
        case 5: {
            const origin = prompt("Nơi đi: ") || "";
            const destination = prompt("Nơi đến: ") || "";
            airlineManager.listAvailableFlights(origin, destination);
            break;
        }
        case 6: {
            const passengerId = parseInt(prompt("ID hành khách: ") || "0");
            airlineManager.listBookingsByPassenger(passengerId);
            break;
        }
        case 7: {
            const totalRevenue = airlineManager.calculateTotalRevenue();
            console.log(`Tổng doanh thu: ${totalRevenue.toLocaleString()}đ`);
            break;
        }
        case 8:
            airlineManager.countFlightsByType();
            break;
        case 9: {
            const flightNumber = prompt("Số hiệu chuyến bay: ") || "";
            const newTimeStr = prompt("Thời gian mới (dd/mm/yyyy hh:mm): ") || "";
            // Parse datetime với validation
            const parts = newTimeStr.split(" ");
            if (parts.length < 1) {
                console.log("Định dạng thời gian không hợp lệ!");
                break;
            }
            const datePart = parts[0];
            const timePart = parts[1] || "00:00";
            const dateParts = datePart.split("/");
            const timeParts = timePart.split(":");
            if (dateParts.length !== 3 || timeParts.length !== 2) {
                console.log("Định dạng thời gian không hợp lệ! Sử dụng: dd/mm/yyyy hh:mm");
                break;
            }
            const day = parseInt(dateParts[0]);
            const month = parseInt(dateParts[1]);
            const year = parseInt(dateParts[2]);
            const hour = parseInt(timeParts[0]);
            const minute = parseInt(timeParts[1]);
            if (isNaN(day) || isNaN(month) || isNaN(year) || isNaN(hour) || isNaN(minute)) {
                console.log("Thời gian không hợp lệ!");
                break;
            }
            const newDepartureTime = new Date(year, month - 1, day, hour, minute);
            airlineManager.updateFlightTime(flightNumber, newDepartureTime);
            break;
        }
        case 10: {
            const flightNumber = prompt("Số hiệu chuyến bay: ") || "";
            airlineManager.getFlightPassengerList(flightNumber);
            break;
        }
        case 11:
            airlineManager.listAllPassengers();
            break;
        case 12:
            airlineManager.listAllFlights();
            break;
        case 13:
            console.log("Thoát chương trình...");
            break;
        default:
            console.log("Lựa chọn không hợp lệ!");
    }
} while (choice !== 13);
//# sourceMappingURL=HN_KS24_CNTT2_IT104_SS10_Bai1.js.map