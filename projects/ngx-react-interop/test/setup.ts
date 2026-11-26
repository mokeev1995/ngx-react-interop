// Tell React that tests wrap updates in act(); silences "not wrapped in act" warnings.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
