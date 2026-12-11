package u08_cucumber.bmi;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectClasspathResource;
import org.junit.platform.suite.api.Suite;

import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;
import static io.cucumber.junit.platform.engine.Constants.PLUGIN_PROPERTY_NAME;

/**
 * JUnit 5 Suite entry point for executing BMI Cucumber BDD tests.
 * Explicitly selects the BMI feature files under src/test/resources/features/
 * and binds step definitions in package u08_cucumber.bmi.
 */
@Suite
@IncludeEngines("cucumber")
@SelectClasspathResource("features/bmi_calculation.feature")
@SelectClasspathResource("features/using_outline.feature")
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "u08_cucumber.bmi")
@ConfigurationParameter(key = PLUGIN_PROPERTY_NAME, value = "pretty")
public class RunCucumberTest {
}
