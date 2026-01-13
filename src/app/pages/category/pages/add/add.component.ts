import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from '../../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { AddCategoryComponent } from '../../../../shared/components/category/add/add.component';

@Component({
  selector: 'app-add',
  standalone: true,
  imports: [CommonModule, PageBreadcrumbComponent, AddCategoryComponent],
  templateUrl: './add.component.html',
  styleUrls: ['./add.component.css']
})
export class AddComponent {

}
