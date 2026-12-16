import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SolicitudComponent } from '../submodulos/_solicitud.component';
import { CondicionGiroComponent } from '../submodulos/condicionesgiro/componentes/_condicionesGiro.component';
import { FirmantesComponent } from '../submodulos/firmantes/componentes/_firmantes.component';
import { BpmDatosComponent } from '../../../../bpm/util/bpmdatos/componentes/bpmDatos.component';

import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-cabecera',
  templateUrl: 'cabecera.html',
  standalone: true,
  imports: [SharedModule, FirmantesComponent, CondicionGiroComponent, BpmDatosComponent, SolicitudComponent]
})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponente: SolicitudComponent;

  @ViewChild(CondicionGiroComponent, { static: true })
  condicionGiroComponent: CondicionGiroComponent;

  @ViewChild(FirmantesComponent, { static: true })
  firmantesComponent: FirmantesComponent;

  @ViewChild(BpmDatosComponent, { static: true })
  bpmDatosComponent: BpmDatosComponent;


  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'SOLICITUDVISTA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    // Primero asignar componentes antes de iniciar
    this.componentebpm = this.bpmDatosComponent;
    this.componentebpm.componenteprincipal = this.solicitudComponente;
    this.componentebpm.esdocsporproducto = true;
    this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponente.alias;
    super.init(null, this.route);
  }

  ngAfterViewInit() {
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.lconsulta = [];
    this.fijarFiltrosConsulta();
    // fija datos consulta catalogos.
    this.llenarConsultaCatalogos();
    // Consulta datos.
    const consultaSoli = this.solicitudComponente.crearDtoConsulta();
    this.addConsultaPorAlias(this.solicitudComponente.alias, consultaSoli);

    const consultaCondGiro = this.condicionGiroComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.condicionGiroComponent.alias, consultaCondGiro);

    const consultaFirmante = this.firmantesComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.firmantesComponent.alias, consultaFirmante);
  }

  private fijarFiltrosConsulta() {
    this.solicitudComponente.fijarFiltrosConsulta(this.mfiltros.pk);
    this.condicionGiroComponent.fijarFiltrosConsulta(this.mfiltros.pk);
    this.firmantesComponent.fijarFiltrosConsulta(this.mfiltros.pk);
  }

  validaFiltrosConsulta(): boolean {
    return this.solicitudComponente.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.manejaRespuestaCatalogos(resp);
    this.solicitudComponente.postQuery(resp);
    this.condicionGiroComponent.postQuery(resp);
    this.firmantesComponent.postQuery(resp);

    if (!this.estaVacio(this.solicitudComponente.registro.pk)) {
      this.solicitudComponente.desabilita = true;
    } else {
      this.solicitudComponente.desabilita = false;
    }
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (!this.validar()) {
      return;
    }
    if (this.solicitudComponente.registro.cpersona === undefined) {
      this.solicitudComponente.registro.cpersona = this.solicitudComponente.mcampos.cpersona;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    super.addMantenimientoPorAlias(this.solicitudComponente.alias, this.solicitudComponente.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.condicionGiroComponent.alias, this.condicionGiroComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.firmantesComponent.alias, this.firmantesComponent.getMantenimiento(3));
    super.grabar();
  }

  private validar() {
    if (this.solicitudComponente.lregistros.length === 0) {
      this.mostrarMensajeError('INGRESE DATOS DE LA SOLICITUD');
      return false;
    }
    if (this.solicitudComponente.mcampos.cpersona === undefined) {
      this.mostrarMensajeError('INGRESE DATOS DEl TIUTULAR DE LA SOLICITUD');
      return false;
    }
    if (this.firmantesComponent.lregistros.length === 0) {
      this.mostrarMensajeError('FIRMANTES REQUERIDOS');
      return false;
    }
    return true;
  }
  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.solicitudComponente.postCommitEntityBean(resp);
    this.condicionGiroComponent.postCommitEntityBean(resp);
    this.firmantesComponent.postCommitEntityBean(resp);
    if (this.grabo) {
      this.solicitudComponente.desabilita = true;
    }
    this.mcampos.csolicitud = resp.csolicitud;
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.solicitudComponente.mcampos.cpersona = reg.registro.cpersona;
      this.solicitudComponente.mcampos.nombre = reg.registro.nombre;
      this.solicitudComponente.registro.nombre = reg.registro.nombre;
    }
  }

  consultarCatalogos(): any {
    this.limpiarMensajes();
    this.lconsulta = [];
    this.llenarConsultaCatalogos();

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.limpiarMensajes();
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          this.manejaRespuestaCatalogos(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  llenarConsultaCatalogos() {
    const mfiltrosprod: any = { 'pk_cmodulo': 5 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosprod, {});
    consultaProd.cantidad = 50;
    this.addConsultaPorAlias('PRODUCTO', consultaProd);

    const consultaTipoProd = super.crearConsulta('TvisProducto', 'Y', 't.nombre', { 'pk_cmodulo': 5 }, {});
    consultaTipoProd.cantidad = 500;
    this.addConsultaPorAlias('TIPOPRODUCTO', consultaTipoProd);

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', { 'visible': '1' }, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaPorAlias('SUCURSAL', consultaSucursal);

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaPorAlias('AGENCIA', consultaAgencia);

    const consultaTipoFirma = super.crearConsulta('TvisTipoFirma', 'Y', 't.nombre', {}, {});
    consultaTipoFirma.cantidad = 10;
    this.addConsultaPorAlias('TIPOFIRMA', consultaTipoFirma);

    const consultaCondGiro = super.crearConsulta('TvisTipoInstruccionGiro', 'Y', 't.nombre', {}, {});
    consultaCondGiro.cantidad = 10;
    this.addConsultaPorAlias('CONDICIONGIRO', consultaCondGiro);
  }

  /**Manejo respuesta de consulta de catalogos. */
  private manejaRespuestaCatalogos(resp: any) {
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.solicitudComponente.lproducto, resp.PRODUCTO, 'pk.cproducto');
      this.solicitudComponente.ltipoproductototal = resp.TIPOPRODUCTO;
      this.llenaListaCatalogo(this.solicitudComponente.lsucursales, resp.SUCURSAL, 'pk.csucursal');
      this.solicitudComponente.lagenciastotal = resp.AGENCIA;
      this.llenaListaCatalogo(this.solicitudComponente.ltipocondiciongiro, resp.CONDICIONGIRO, 'pk');
      this.llenaListaCatalogo(this.firmantesComponent.ltipofirma, resp.TIPOFIRMA, 'pk');
    }
  }

}
