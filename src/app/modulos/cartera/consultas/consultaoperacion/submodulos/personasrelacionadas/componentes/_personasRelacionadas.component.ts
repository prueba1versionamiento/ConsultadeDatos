import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SolicitudComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/submodulos/datosgenerales/componentes/_solicitud.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-personas-rel',
  templateUrl: '_personasRelacionadas.html',
  standalone: true,
  imports: [SharedModule],
})
export class PersonasRelacionadasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  operacion: SolicitudComponent;

  public lcausaeliminacion: any = [{ label: '...', value: null }];

  public lestadoregistro: any = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarOperacionPersona', 'TCAROPERACIONPERSONA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {

  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  consultar() {

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = 1 ');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = 1 ');
    consulta.addSubquery('TcarRelacionPersona', 'nombre', 'nrelacion', 'i.pk=t.crelacion');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
  }
}
