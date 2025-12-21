# Week 4: Building Packages

In ROS 2, Python is a widely used language for developing robot applications due to its readability, extensive libraries, and rapid prototyping capabilities. ROS 2 provides `rclpy`, a client library that enables Python developers to write ROS 2 nodes and interact with the ROS 2 ecosystem. This chapter will focus on creating a simple ROS 2 node using `rclpy` and discuss the structure of Python packages in ROS 2.

## ROS 2 Python Packages

ROS 2 projects are organized into packages. A Python package in ROS 2 typically contains Python modules, scripts, and configuration files. Key files in a ROS 2 Python package include:

*   `setup.py`: This file is essential for building and installing Python packages. It defines package metadata, dependencies, and entry points for executable scripts.
*   `package.xml`: Provides metadata about the ROS 2 package, such as its name, description, maintainers, license, and dependencies on other ROS 2 packages.
*   Python modules (`.py` files): Contain the actual code for your nodes, libraries, and other functionalities.

### Example `setup.py` structure (simplified):

```python
from setuptools import setup

package_name = 'my_robot_controller'

setup(
    name=package_name,
    version='0.0.0',
    packages=[package_name],
    data_files=[
        ('share/ament_index/resource_index/packages', ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='Your Name',
    maintainer_email='your.email@example.com',
    description='A simple ROS 2 Python package for robot control',
    license='Apache License 2.0',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'simple_publisher = my_robot_controller.simple_publisher_node:main',
            'simple_subscriber = my_robot_controller.simple_subscriber_node:main',
        ],
    },
)
```

This `setup.py` defines two console scripts: `simple_publisher` and `simple_subscriber`, which will be executable commands after the package is installed. These scripts point to `main` functions within specific Python modules (`simple_publisher_node.py` and `simple_subscriber_node.py`) inside the `my_robot_controller` package.

## A Simple ROS 2 Python Node (Publisher)

Let's create a basic ROS 2 publisher node that continuously publishes a "Hello ROS 2!" message to a topic. This node will be named `minimal_publisher`.

First, ensure you have ROS 2 installed and sourced. Then, create a new ROS 2 package (if you haven't already, for example, `my_robot_controller`). Inside the `my_robot_controller` directory, create a Python file, e.g., `my_robot_controller/simple_publisher_node.py`:

```python
import rclpy
from rclpy.node import Node

from std_msgs.msg import String

class MinimalPublisher(Node):

    def __init__(self):
        super().__init__('minimal_publisher')
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = 'Hello ROS 2! %d' % self.i
        self.publisher_.publish(msg)
        self.get_logger().info('Publishing: "%s"' % msg.data)
        self.i += 1

def main(args=None):
    rclpy.init(args=args)

    minimal_publisher = MinimalPublisher()

    rclpy.spin(minimal_publisher)

    # Destroy the node explicitly
    # (optional - otherwise it will be done automatically
    # when the garbage collector destroys the node object)
    minimal_publisher.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### Code Explanation:

1.  **`import rclpy` and `from rclpy.node import Node`**: Imports the necessary `rclpy` library and the `Node` class, which is the base class for all ROS 2 nodes.
2.  **`from std_msgs.msg import String`**: Imports the `String` message type from the `std_msgs` package. This is a common message type for sending plain text.
3.  **`class MinimalPublisher(Node):`**: Defines our node class, inheriting from `rclpy.node.Node`.
4.  **`super().__init__('minimal_publisher')`**: The constructor calls the base class constructor and gives our node the name `minimal_publisher`.
5.  **`self.publisher_ = self.create_publisher(String, 'topic', 10)`**: Creates a publisher. 
    *   `String`: The message type to publish.
    *   `'topic'`: The name of the topic to publish to.
    *   `10`: The quality of service (QoS) depth, which determines the size of the message queue.
6.  **`self.timer = self.create_timer(timer_period, self.timer_callback)`**: Creates a timer that will call the `self.timer_callback` method every `timer_period` seconds (0.5 seconds in this case).
7.  **`timer_callback(self)`**: This method is executed periodically by the timer. It creates a `String` message, sets its `data` field, publishes it using `self.publisher_.publish(msg)`, and logs the published message.
8.  **`main(args=None):`**: This is the entry point for the node when executed as a script.
    *   **`rclpy.init(args=args)`**: Initializes the `rclpy` library.
    *   **`minimal_publisher = MinimalPublisher()`**: Creates an instance of our `MinimalPublisher` node.
    *   **`rclpy.spin(minimal_publisher)`**: Keeps the node alive and allows it to process callbacks (like the timer callback). This function blocks until the node is shut down.
    *   **`minimal_publisher.destroy_node()` and `rclpy.shutdown()`**: Cleans up the node and shuts down the `rclpy` library gracefully.

## Running the Node

To make this node executable, ensure that your `setup.py` (located in the root of your `my_robot_controller` package) includes an `entry_points` section like the one shown above, pointing to `simple_publisher_node:main`.

After updating `setup.py`, you need to build and install your package:

1.  Navigate to the root of your workspace (e.g., `~/ros2_ws`).
2.  Build the package: `colcon build --packages-select my_robot_controller`
3.  Source the workspace: `source install/setup.bash` (Linux/macOS) or `install/setup.ps1` (Windows PowerShell)

Now, you can run your publisher node:

```bash
ros2 run my_robot_controller simple_publisher
```

In a separate terminal, you can observe the messages being published using the `ros2 topic echo` command:

```bash
ros2 topic echo /topic
```

You should see the "Hello ROS 2!" messages appearing in the subscriber terminal, demonstrating basic ROS 2 communication.
