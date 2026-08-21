export const CONFIGURATOR_FRAGMENT = `#graphql
  fragment ConfiguratorTemplate on Metaobject {
    id
    handle
    type
    _name: field(key: "name") { value }
    _description: field(key: "description") { value }
    _incompatible_rules: field(key: "incompatible_rules") { value }
    _status: field(key: "status") { value }
    _steps: field(key: "steps") {
      references(first: 20) {
        nodes {
          ... on Metaobject {
            id
            handle
            _name: field(key: "name") { value }
            _description: field(key: "description") { value }
            _step_type: field(key: "step_type") { value }
            _display_style: field(key: "display_style") { value }
            _sort_order: field(key: "sort_order") { value }
            _options: field(key: "options") {
              references(first: 50) {
                nodes {
                  ... on Metaobject {
                    id
                    handle
                    _name: field(key: "name") { value }
                    _description: field(key: "description") { value }
                    _image: field(key: "image") {
                      reference {
                        ... on MediaImage {
                          image {
                            url
                            altText
                            width
                            height
                          }
                        }
                      }
                    }
                    _price_modifier: field(key: "price_modifier") { value }
                    _price_modifier_type: field(key: "price_modifier_type") { value }
                    _sort_order: field(key: "sort_order") { value }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
` as const;

export const PRODUCT_CONFIGURATOR_QUERY = `#graphql
  query ProductConfigurator($handle: String!) {
    product(handle: $handle) {
      metafield(namespace: "loom_studio", key: "configurator_template") {
        reference {
          ...ConfiguratorTemplate
        }
      }
    }
  }
  ${CONFIGURATOR_FRAGMENT}
` as const;
