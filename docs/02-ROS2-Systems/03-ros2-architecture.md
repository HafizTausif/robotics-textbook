# Week 3: ROS 2 Architecture

Robot Operating System 2 (ROS 2) provides a flexible framework for writing robot software. It is not an operating system in the traditional sense, but rather a collection of tools, libraries, and conventions that aim to simplify the task of creating complex and robust robot applications. ROS 2 is built on a distributed architecture, enabling modularity, reusability, and scalability. This chapter will delve into the core architectural concepts of ROS 2: Nodes, Topics, and Services.

## 1. Nodes: The Executable Units

In ROS 2, a **Node** is a fundamental architectural building block. It is an executable process that performs a specific, focused task within the robot system. Think of nodes as individual programs or modules that work together to achieve a larger robotic function.

### Key Characteristics of Nodes:

*   **Modularity:** Each node typically handles a single responsibility (e.g., controlling a motor, processing camera data, planning a path).
*   **Independence:** Nodes run independently of each other. If one node crashes, it ideally should not bring down the entire robot system.
*   **Communication:** Nodes communicate with each other using ROS 2 communication mechanisms like Topics, Services, and Actions.
*   **Lifecycle Management:** ROS 2 provides mechanisms for managing the lifecycle of nodes, allowing them to be configured, activated, deactivated, and shut down gracefully.

### Example Use Cases:

*   A node to read data from a LIDAR sensor.
*   A node to control the wheels of a mobile robot.
*   A node to perform object detection on camera images.
*   A node to calculate the robot's current position.

## 2. Topics: Asynchronous Data Streaming

**Topics** are the most common way for nodes to exchange data in ROS 2. They implement a publish-subscribe communication model, where nodes can publish messages to a topic, and other nodes can subscribe to that topic to receive those messages. This is an asynchronous, one-to-many communication pattern, meaning a publisher doesn't know or care how many subscribers there are, and subscribers don't know or care who the publisher is.

### Key Characteristics of Topics:

*   **One-to-Many:** A single publisher can send data to multiple subscribers.
*   **Asynchronous:** Data flow is continuous and non-blocking.
*   **Message Types:** Each topic has a defined message type (e.g., `sensor_msgs/msg/LaserScan`, `geometry_msgs/msg/Twist`) that dictates the structure of the data being transmitted.
*   **Data Streaming:** Ideal for continuous streams of data, such as sensor readings (e.g., camera images, LIDAR scans, IMU data) or motor commands.
*   **Loose Coupling:** Publishers and subscribers are loosely coupled, enhancing system flexibility.

### How Topics Work:

1.  **Publisher:** A node creates a publisher to send messages of a specific type to a named topic.
2.  **Subscriber:** A node creates a subscriber to receive messages of a specific type from a named topic.
3.  **DDS (Data Distribution Service):** Underneath ROS 2, the Data Distribution Service (DDS) handles the actual transportation of messages between publishers and subscribers across the network.

### Example:

*   A `laser_sensor_node` publishes `sensor_msgs/msg/LaserScan` messages to the `/scan` topic.
*   A `navigation_node` subscribes to the `/scan` topic to receive laser data for mapping and obstacle avoidance.
*   A `teleop_node` publishes `geometry_msgs/msg/Twist` messages (linear and angular velocity commands) to the `/cmd_vel` topic.
*   A `motor_controller_node` subscribes to `/cmd_vel` to drive the robot.

## 3. Services: Synchronous Request-Response

While Topics are excellent for continuous, asynchronous data streams, **Services** are designed for synchronous request-response communication between nodes. When a node needs a specific task performed by another node and expects an immediate result, it uses a service.

### Key Characteristics of Services:

*   **One-to-One:** A client sends a request to a service server and waits for a response.
*   **Synchronous:** The client blocks and waits until the server processes the request and sends back a response.
*   **Request/Response Types:** Each service defines a request message type and a response message type.
*   **Explicit Invocation:** Services are explicitly called by a client, unlike topics where data flows continuously.
*   **Reliability:** Guarantees that the request is delivered and a response is received (or an error occurs).

### How Services Work:

1.  **Service Server:** A node creates a service server that advertises a specific service name and type. It implements a callback function to handle incoming requests.
2.  **Service Client:** A node creates a service client to call a specific service by name and type. It sends a request message and waits for the response.

### Example:

*   A `mapping_node` provides a `map_server/srv/SaveMap` service.
*   A `user_interface_node` acts as a client to this service. When a user clicks "Save Map," the `user_interface_node` sends a `SaveMap.Request` to the `mapping_node` and waits for a `SaveMap.Response` indicating success or failure.
*   A `robot_arm_node` provides an `arm_control/srv/SetGripperState` service.
*   A `task_planner_node` acts as a client to set the gripper to an open or closed state.

## Conclusion

Nodes, Topics, and Services are the fundamental pillars of ROS 2 architecture, enabling robust, modular, and distributed robotic systems. By understanding and effectively utilizing these communication primitives, developers can design sophisticated robot applications capable of complex perception, planning, and action in diverse environments. This modularity not only simplifies development but also promotes reusability and maintainability of code across different robotic platforms.
