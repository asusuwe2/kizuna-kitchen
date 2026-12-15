import { Controller, Get, Module, NotFoundException, Param } from '@nestjs/common';
import { categories, chefs, menus, outlets, reviews } from '@kizuna/shared';

@Controller('catalog')
export class CatalogController {
  @Get('menus')
  menus() {
    return menus;
  }

  @Get('menus/:id')
  menu(@Param('id') id: string) {
    const menu = menus.find((item) => item.id === id);
    if (!menu) throw new NotFoundException('Menu tidak ditemukan');
    return menu;
  }

  @Get('categories')
  categories() {
    return categories;
  }

  @Get('outlets')
  outlets() {
    return outlets;
  }

  @Get('outlets/:code')
  outlet(@Param('code') code: string) {
    const outlet = outlets.find((item) => item.code === code.toUpperCase());
    if (!outlet) throw new NotFoundException('Outlet tidak ditemukan');
    return outlet;
  }

  @Get('chefs')
  chefs() {
    return chefs;
  }

  @Get('reviews')
  reviews() {
    return reviews;
  }
}

@Module({ controllers: [CatalogController] })
export class CatalogModule {}
