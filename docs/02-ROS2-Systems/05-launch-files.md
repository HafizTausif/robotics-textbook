# Week 5: Launch Files

As robotic systems grow in complexity, managing and orchestrating multiple ROS 2 nodes, each with its own configurations, can become challenging. **Launch files** in ROS 2 provide a powerful and flexible way to start, configure, and manage multiple nodes and other ROS 2 entities simultaneously. Coupled with **parameters**, launch files allow for dynamic configuration and adaptation of robot behavior without recompiling code.

## 1. Launch Files: Orchestrating Your Robot System

Launch files are XML or Python files that define how a set of ROS 2 nodes and other processes should be started. They enable you to:

*   Start multiple nodes with a single command.
*   Set parameters for individual nodes or for the entire system.
*   Remap topic names or service names.
*   Include other launch files, creating modular and reusable configurations.
*   Define conditional logic for starting nodes based on certain conditions.
*   Set environment variables.

### Python Launch Files (Recommended in ROS 2)

ROS 2 predominantly uses Python-based launch files, offering more flexibility and programmatic control compared to the XML launch files of ROS 1. Python launch files are essentially Python scripts that define the launch description.

### Structure of a Python Launch File:

A typical Python launch file (`.launch.py`) looks like this:

```python
import os

from ament_index_python.packages import get_package_share_directory

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, TextSubstitution

from launch_ros.actions import Node

def generate_launch_description():
    # Declare launch arguments
    robot_name_arg = DeclareLaunchArgument(
        'robot_name',
        default_value=TextSubstitution(text='my_robot'),
        description='Name of the robot')

    use_sim_time_arg = DeclareLaunchArgument(
        'use_sim_time',
        default_value=TextSubstitution(text='false'),
        description='Use simulation time')

    # Get the path to the config file for the controller node
    config_dir = os.path.join(
        get_package_share_directory('my_robot_controller'),
        'config')
    controller_params_file = os.path.join(config_dir, 'controller_params.yaml')

    # Define nodes to be launched
    minimal_publisher_node = Node(
        package='my_robot_controller',
        executable='simple_publisher',
        name='robot_publisher',
        parameters=[
            {'publish_frequency': 10.0},
            controller_params_file
        ],
        remappings=[
            ('/topic', ['/', LaunchConfiguration('robot_name'), '/data'])
        ],
        output='screen',
        emulate_tty=True, # Required for output to screen when using ROS 2 with Docusaurus
    )

    # Include another launch file (e.g., a sensor launch file)
    another_package_dir = get_package_share_directory('another_ros_package')
    sensor_launch_file = os.path.join(another_package_dir, 'launch', 'sensor.launch.py')

    sensor_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(sensor_launch_file),
        launch_arguments={'sensor_id': 'front_lidar'}.items()
    )

    return LaunchDescription([
        robot_name_arg,
        use_sim_time_arg,
        minimal_publisher_node,
        sensor_launch
    ])
```

### Key Launch File Elements:

*   **`LaunchDescription()`**: The root object of every Python launch file.
*   **`Node()`**: Represents a ROS 2 node to be launched. Key arguments include:
    *   `package`: The name of the ROS 2 package containing the executable.
    *   `executable`: The name of the executable (as defined in `setup.py` for Python nodes, or the binary name for C++ nodes).
    *   `name`: An optional, unique name for the node instance. If not provided, ROS 2 assigns one.
    *   `parameters`: A list of parameters to set for the node. Can be dictionaries, YAML file paths, or `LaunchConfiguration` objects.
    *   `remappings`: A list of `(original_name, new_name)` tuples to remap topics, services, or actions.
    *   `output`: Where to direct the node's standard output (e.g., `'screen'`, `'log'`).
*   **`DeclareLaunchArgument()`**: Defines an argument that can be passed to the launch file from the command line. `LaunchConfiguration()` is then used to access its value within the launch file.
*   **`IncludeLaunchDescription()`**: Allows embedding one launch file within another, promoting modularity.
*   **`PythonLaunchDescriptionSource()`**: Used with `IncludeLaunchDescription` to specify a Python launch file to include.
*   **`TextSubstitution`**: Used to provide a simple string value for launch arguments or parameters.

## 2. Parameters: Configuring Nodes at Runtime

**Parameters** are dynamic configuration values that can be set for ROS 2 nodes at runtime. They allow you to modify a node's behavior without recompiling its source code. Parameters are typically loaded from YAML files or set directly in launch files or via the command line.

### How Parameters Work:

1.  **Declaration:** Nodes declare the parameters they expect, along with their types and default values, within their code.
2.  **Setting:** Parameters can be set from:
    *   **Launch Files:** As shown in the `parameters` argument of the `Node` action, you can pass a dictionary of key-value pairs or a path to a YAML file.
    *   **YAML Files:** A common practice is to define node parameters in a YAML file (e.g., `controller_params.yaml`):

        ```yaml
        my_robot_controller:
          robot_publisher:
            publish_frequency: 5.0
            sensor_id: 'front_camera'
            debug_mode: true
        ```
        This YAML file structure mirrors the node and parameter hierarchy. The `my_robot_controller` is the package name, `robot_publisher` is the node name, and the subsequent keys are the parameters.
    *   **Command Line:** Using `ros2 run` or `ros2 launch` with `--ros-args -p <param_name>:=<value>`.
3.  **Accessing:** Nodes access parameter values using `get_parameter()` or `get_parameters()` methods provided by the `rclpy.node.Node` class.

### Example Node Parameter Usage (Python):

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class ConfigurablePublisher(Node):

    def __init__(self):
        super().__init__('configurable_publisher')

        # Declare parameters with default values
        self.declare_parameter('publish_frequency', 1.0)
        self.declare_parameter('message_prefix', 'Data from ')

        # Get parameter values
        publish_frequency = self.get_parameter('publish_frequency').get_parameter_value().double_value
        self.message_prefix = self.get_parameter('message_prefix').get_parameter_value().string_value

        self.publisher_ = self.create_publisher(String, 'configurable_topic', 10)
        self.timer = self.create_timer(1.0 / publish_frequency, self.timer_callback)
        self.i = 0
        self.get_logger().info(f'Publisher initialized with frequency: {publish_frequency} Hz, prefix: {self.message_prefix}')

    def timer_callback(self):
        msg = String()
        msg.data = f'{self.message_prefix} count: {self.i}'
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1

def main(args=None):
    rclpy.init(args=args)
    node = ConfigurablePublisher()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

In this example, `publish_frequency` and `message_prefix` can be configured via launch files or command line, allowing for flexible behavior without code changes.

## Conclusion

Launch files and parameters are indispensable tools in ROS 2 development. Launch files streamline the startup of complex robotic applications, ensuring that all necessary nodes are launched with their appropriate configurations and remappings. Parameters provide runtime flexibility, allowing developers and users to fine-tune robot behavior without requiring recompilation. Together, they significantly enhance the manageability, reusability, and configurability of ROS 2 systems.
