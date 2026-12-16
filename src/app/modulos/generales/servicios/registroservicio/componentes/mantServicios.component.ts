import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { MetodosComponent } from './metodos.component';
import { ParametrosComponent } from './parametros.component';
import { EncabezadosComponent } from './encabezados.component';
import { ServicioComponent } from './servicio.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-mant-servicios',
  templateUrl: 'mantServicios.html',
  standalone: true,
  imports: [SharedModule]
})
export class MantServiciosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Input()
  public servicio: ServicioComponent;

  @Input()
  public metodos: MetodosComponent;

  @Input()
  public parametros: ParametrosComponent;

  @Input()
  public encabezados: EncabezadosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'MANTTIPODOCUMENTO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  public obtenerlParamsPorMetodo() {
    const lcampos = [];
    if (this.metodos.registro == null) {
      return lcampos;
    }

    this.parametros.mcampos.cmetodoactual = this.metodos.registro.pk.cmetodo;
    for (const i in this.parametros.lregistros) {
      if (this.parametros.lregistros.hasOwnProperty(i)) {
        const item = this.parametros.lregistros[i];
        if (this.metodos.registro.pk.cmetodo === item.pk.cmetodo) {
          lcampos.push(item);
        }
      }
    }
    return lcampos;
  }

  eliminarParametros(event) {
    const cmetodo = event.registro.pk.cmetodo;
    for (const i in this.parametros.lregistros) {
      if (this.parametros.lregistros.hasOwnProperty(i)) {
        const item = this.parametros.lregistros[i];
        if (item.pk.cmetodo === cmetodo) {
          this.parametros.selectRegistro(item);
          this.parametros.eliminar();
        }
      }
    }
  }

}
