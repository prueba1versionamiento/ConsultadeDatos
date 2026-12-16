import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

export interface SolicitudAnuladaI {
  cworkitemid: number;
  montooriginal: number;
  grupo: null;
  task_id: null;
  cpersona: number;
  csucursal: number;
  cflujo: number;
  cgrupo: null;
  fingreso: number;
  csolicitud: number;
  cestatussolicitud: string;
  usuario: string;
  cusuarioingreso: string;
  cagencia: number;
}

@Component({
  selector: 'app-cartera-anularsolicitud',
  templateUrl: 'anular-solicitud.cartera.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class AnularSolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  displayAnulaSol: boolean = false;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  groupRows: string[] = ['csolicitud', 'fingreso', 'cusuarioingreso', 'montooriginal'];
  lreg: any[] = []

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSolicitud', 'SOLICITUD', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.rqConsulta.grabarlog = '0';
  }

  ngAfterViewInit() {

  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  actualizar() {
    super.actualizar();
    this.registro.cestatussolicitud = 'ANU';
    this.registro.cusuarioanulacion = this.appService.dtoServicios.mradicacion['cu'];
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'SOLICITUDANULADAS';
    this.rqConsulta.cpersona = this.mcampos.cpersona;
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return this.mcampos.cpersona ? true : false;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod === 'OK') {
      if ('SOLICITUDANULADAS' in resp) {
        this.lreg = resp['SOLICITUDANULADAS'];
      }
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);

    if (resp.cod == "OK") {
      this.consultar();
    }

  }

  mostrarLovPersonas(): void {
    // this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }

  consultarSolicitud() {
    this.encerarConsulta();
    delete this.rqConsulta.CODIGOCONSULTA;
    if (this.estaVacio(this.mcampos.regseleccionado)) {
      this.mostrarMensajeError('Se necesita seleccionar un codigo solicitud');
      return;
    }
    this.dtoConsultaSol();
    super.consultar();

  }

  dtoConsultaSol() {
    const consulta = super.crearConsulta('TcarSolicitud', 'N', 't.pk', { pk: this.mcampos.regseleccionado.csolicitud }, {});
    this.addConsultaPorAlias('SOLICITUD', consulta);
    return consulta;
  }


  anularSolicitud() {
    this.limpiarMensajes();
    if (this.estaVacio(this.registro.comentario)) {
      this.mostrarMensajeError('Debe emitir un comentario para anular solicitud');
      return;
    }
    this.selectRegistro(this.registro);
    this.rqMantenimiento.csolicitud = this.registro.pk;
    this.actualizar();
    this.grabar();
    this.displayAnulaSol = false;
  }

  mostrarDialogAnular(reg: SolicitudAnuladaI) {
    this.displayAnulaSol = true;
    this.mcampos.regseleccionado = reg;
    this.consultarSolicitud();
  }

  anularSolicitudFallido() {
    this.displayAnulaSol = false;
    this.registro.comentario = '';
  }
}
