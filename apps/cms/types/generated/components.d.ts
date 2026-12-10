import type { Schema, Struct } from '@strapi/strapi';

export interface AboutHero extends Struct.ComponentSchema {
  collectionName: 'components_about_heros';
  info: {
    displayName: 'About hero';
  };
  attributes: {
    image: Schema.Attribute.Component<'shared.photo', false>;
    title: Schema.Attribute.String;
  };
}

export interface AboutIntro extends Struct.ComponentSchema {
  collectionName: 'components_about_intros';
  info: {
    displayName: 'Intro';
  };
  attributes: {
    lead: Schema.Attribute.Text;
    statement: Schema.Attribute.Text;
  };
}

export interface AboutPhilosophy extends Struct.ComponentSchema {
  collectionName: 'components_about_philosophys';
  info: {
    displayName: 'Philosophy';
  };
  attributes: {
    body: Schema.Attribute.Text;
    detailCaption: Schema.Attribute.String;
    detailImage: Schema.Attribute.Component<'shared.photo', false>;
    heading: Schema.Attribute.String;
    images: Schema.Attribute.Component<'shared.photo', true> &
      Schema.Attribute.SetMinMax<
        {
          max: 2;
        },
        number
      >;
  };
}

export interface AboutWhatWeMakeRow extends Struct.ComponentSchema {
  collectionName: 'components_about_what_we_make_rows';
  info: {
    description: 'Link a collection or a shop category, not both.';
    displayName: 'What we make row';
  };
  attributes: {
    collection: Schema.Attribute.Relation<
      'oneToOne',
      'api::collection.collection'
    >;
    line: Schema.Attribute.String;
    linkLabel: Schema.Attribute.String;
    shopCategory: Schema.Attribute.Relation<
      'oneToOne',
      'api::shop-category.shop-category'
    >;
    title: Schema.Attribute.String;
  };
}

export interface HomeAccessoryTile extends Struct.ComponentSchema {
  collectionName: 'components_home_accessory_tiles';
  info: {
    description: 'Link an accessories product.';
    displayName: 'Accessory tile';
  };
  attributes: {
    image: Schema.Attribute.Component<'shared.photo', false>;
    product: Schema.Attribute.Relation<'oneToOne', 'api::product.product'>;
    title: Schema.Attribute.String;
  };
}

export interface HomeCampaign extends Struct.ComponentSchema {
  collectionName: 'components_home_campaigns';
  info: {
    description: 'Title and photo come from the linked lookbook.';
    displayName: 'Campaign';
  };
  attributes: {
    line: Schema.Attribute.String;
    lookbook: Schema.Attribute.Relation<'oneToOne', 'api::lookbook.lookbook'>;
  };
}

export interface HomeFeaturedEdit extends Struct.ComponentSchema {
  collectionName: 'components_home_featured_edits';
  info: {
    description: 'Pick exactly 2 items.';
    displayName: 'Featured edit';
  };
  attributes: {
    collection: Schema.Attribute.Relation<
      'oneToOne',
      'api::collection.collection'
    >;
    images: Schema.Attribute.Component<'shared.photo', true> &
      Schema.Attribute.SetMinMax<
        {
          max: 2;
        },
        number
      >;
    items: Schema.Attribute.Relation<'oneToMany', 'api::product.product'>;
    title: Schema.Attribute.String;
  };
}

export interface HomeHero extends Struct.ComponentSchema {
  collectionName: 'components_home_heros';
  info: {
    displayName: 'Home hero';
  };
  attributes: {
    headline: Schema.Attribute.String;
    image: Schema.Attribute.Component<'shared.photo', false>;
    lead: Schema.Attribute.Text;
  };
}

export interface HomeWomenEdit extends Struct.ComponentSchema {
  collectionName: 'components_home_women_edits';
  info: {
    description: 'Pick exactly 2 women products.';
    displayName: 'Women edit';
  };
  attributes: {
    image: Schema.Attribute.Component<'shared.photo', false>;
    items: Schema.Attribute.Relation<'oneToMany', 'api::product.product'>;
  };
}

export interface LinksCollectionLink extends Struct.ComponentSchema {
  collectionName: 'components_links_collection_links';
  info: {
    description: 'Ticker link to a collection.';
    displayName: 'Collection link';
  };
  attributes: {
    collection: Schema.Attribute.Relation<
      'oneToOne',
      'api::collection.collection'
    > &
      Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface LinksLookbookLink extends Struct.ComponentSchema {
  collectionName: 'components_links_lookbook_links';
  info: {
    description: 'Ticker link to a lookbook.';
    displayName: 'Lookbook link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    lookbook: Schema.Attribute.Relation<'oneToOne', 'api::lookbook.lookbook'> &
      Schema.Attribute.Required;
  };
}

export interface LinksProductLink extends Struct.ComponentSchema {
  collectionName: 'components_links_product_links';
  info: {
    description: 'Ticker link to a product.';
    displayName: 'Product link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    product: Schema.Attribute.Relation<'oneToOne', 'api::product.product'> &
      Schema.Attribute.Required;
  };
}

export interface LinksShopCategoryLink extends Struct.ComponentSchema {
  collectionName: 'components_links_shop_category_links';
  info: {
    description: 'Ticker link to a shop category.';
    displayName: 'Shop category link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    shopCategory: Schema.Attribute.Relation<
      'oneToOne',
      'api::shop-category.shop-category'
    > &
      Schema.Attribute.Required;
  };
}

export interface ProductStyledWith extends Struct.ComponentSchema {
  collectionName: 'components_product_styled_withs';
  info: {
    description: 'Up to 3 products. If empty, the front end picks items by audience.';
    displayName: 'Styled with';
  };
  attributes: {
    image: Schema.Attribute.Component<'shared.photo', false>;
    items: Schema.Attribute.Relation<'oneToMany', 'api::product.product'>;
  };
}

export interface SectionsChapter extends Struct.ComponentSchema {
  collectionName: 'components_sections_chapters';
  info: {
    description: 'A chapter title over a full photo.';
    displayName: 'Chapter';
  };
  attributes: {
    image: Schema.Attribute.Component<'shared.photo', false> &
      Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsLookPair extends Struct.ComponentSchema {
  collectionName: 'components_sections_look_pairs';
  info: {
    description: 'Two looks side by side.';
    displayName: 'Look pair';
  };
  attributes: {
    line: Schema.Attribute.String;
    looks: Schema.Attribute.Component<'shared.look', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 2;
          min: 2;
        },
        number
      >;
  };
}

export interface SectionsLookSet extends Struct.ComponentSchema {
  collectionName: 'components_sections_look_sets';
  info: {
    description: 'Two or three looks.';
    displayName: 'Look set';
  };
  attributes: {
    looks: Schema.Attribute.Component<'shared.look', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 3;
          min: 2;
        },
        number
      >;
  };
}

export interface SectionsStatement extends Struct.ComponentSchema {
  collectionName: 'components_sections_statements';
  info: {
    description: 'A line of text with one look.';
    displayName: 'Statement';
  };
  attributes: {
    look: Schema.Attribute.Component<'shared.look', false> &
      Schema.Attribute.Required;
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedFact extends Struct.ComponentSchema {
  collectionName: 'components_shared_facts';
  info: {
    description: 'A label and value pair.';
    displayName: 'Fact';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedLook extends Struct.ComponentSchema {
  collectionName: 'components_shared_looks';
  info: {
    description: 'A photo linked to products or collections. Opens its first product, or its first collection if it has no products.';
    displayName: 'Look';
  };
  attributes: {
    collections: Schema.Attribute.Relation<
      'oneToMany',
      'api::collection.collection'
    >;
    image: Schema.Attribute.Component<'shared.photo', false> &
      Schema.Attribute.Required;
    products: Schema.Attribute.Relation<'oneToMany', 'api::product.product'>;
  };
}

export interface SharedPhoto extends Struct.ComponentSchema {
  collectionName: 'components_shared_photos';
  info: {
    description: 'An image with alt text. Use for every image.';
    displayName: 'Photo';
  };
  attributes: {
    alt: Schema.Attribute.String & Schema.Attribute.Required;
    focus: Schema.Attribute.Enumeration<
      ['center', 'top', 'bottom', 'left', 'right']
    > &
      Schema.Attribute.DefaultTo<'center'>;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seos';
  info: {
    description: 'Search and social preview. Aim for a title under 60 and a description under 160 characters.';
    displayName: 'SEO';
  };
  attributes: {
    description: Schema.Attribute.Text;
    image: Schema.Attribute.Component<'shared.photo', false>;
    title: Schema.Attribute.String;
  };
}

export interface ShopAudience extends Struct.ComponentSchema {
  collectionName: 'components_shop_audiences';
  info: {
    description: 'One audience whose products the category shows.';
    displayName: 'Audience';
  };
  attributes: {
    audience: Schema.Attribute.Enumeration<
      ['men', 'women', 'kids', 'youth', 'accessories']
    > &
      Schema.Attribute.Required;
  };
}

export interface SiteDefaultSeo extends Struct.ComponentSchema {
  collectionName: 'components_site_default_seos';
  info: {
    description: 'Fallback SEO. The title template must contain %s, which is replaced by the page title.';
    displayName: 'Default SEO';
  };
  attributes: {
    description: Schema.Attribute.Text;
    image: Schema.Attribute.Component<'shared.photo', false>;
    titleTemplate: Schema.Attribute.String;
  };
}

export interface SiteItemDefaults extends Struct.ComponentSchema {
  collectionName: 'components_site_item_defaults';
  info: {
    description: 'Shown on every item page.';
    displayName: 'Item defaults';
  };
  attributes: {
    care: Schema.Attribute.Text;
    delivery: Schema.Attribute.Text;
    returns: Schema.Attribute.Text;
  };
}

export interface SiteNewsletter extends Struct.ComponentSchema {
  collectionName: 'components_site_newsletters';
  info: {
    description: 'Newsletter sign-up copy.';
    displayName: 'Newsletter';
  };
  attributes: {
    heading: Schema.Attribute.String;
    line: Schema.Attribute.String;
  };
}

export interface SiteSocial extends Struct.ComponentSchema {
  collectionName: 'components_site_socials';
  info: {
    description: 'A social profile link.';
    displayName: 'Social';
  };
  attributes: {
    platform: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'about.hero': AboutHero;
      'about.intro': AboutIntro;
      'about.philosophy': AboutPhilosophy;
      'about.what-we-make-row': AboutWhatWeMakeRow;
      'home.accessory-tile': HomeAccessoryTile;
      'home.campaign': HomeCampaign;
      'home.featured-edit': HomeFeaturedEdit;
      'home.hero': HomeHero;
      'home.women-edit': HomeWomenEdit;
      'links.collection-link': LinksCollectionLink;
      'links.lookbook-link': LinksLookbookLink;
      'links.product-link': LinksProductLink;
      'links.shop-category-link': LinksShopCategoryLink;
      'product.styled-with': ProductStyledWith;
      'sections.chapter': SectionsChapter;
      'sections.look-pair': SectionsLookPair;
      'sections.look-set': SectionsLookSet;
      'sections.statement': SectionsStatement;
      'shared.fact': SharedFact;
      'shared.look': SharedLook;
      'shared.photo': SharedPhoto;
      'shared.seo': SharedSeo;
      'shop.audience': ShopAudience;
      'site.default-seo': SiteDefaultSeo;
      'site.item-defaults': SiteItemDefaults;
      'site.newsletter': SiteNewsletter;
      'site.social': SiteSocial;
    }
  }
}
