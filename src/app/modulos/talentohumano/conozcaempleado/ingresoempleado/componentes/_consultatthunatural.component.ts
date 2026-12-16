import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-consulta-tthunatural',
  template: ``,
  standalone: true,
  imports: [SharedModule]
})
export class ConsultaTthuNaturalComponent extends BaseComponent implements OnInit {

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuNatural', 'TTHUNATURAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  consultar() {
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.anio', this.mfiltros, this.mfiltrosesp);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    let cpersona = this.appService.dtoServicios.mradicacion['cp'];
    this.mfiltrosesp.cpersona = ' =' + cpersona + 'and t.pk.ccompania = ' + this.appService.dtoServicios.mradicacion.ccompania;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
}