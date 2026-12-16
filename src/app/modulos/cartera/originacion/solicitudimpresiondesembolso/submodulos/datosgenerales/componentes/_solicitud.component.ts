import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { TipoProductoComponent } from '../../../../../../generales/tipoproducto/componentes/tipoProducto.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
  selector: 'app-solicitud',
  template: '<app-lov-usuarios #gestor (eventoCliente)=fijarLovGestor($event)></app-lov-usuarios><app-lov-usuarios #ejecutivo (eventoCliente)=fijarLovEjecutivo($event)></app-lov-usuarios>',
  standalone: true,
  imports: [LovUsuariosComponent]
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('gestor', { static: false })
  private lovUsuarioGestor: LovUsuariosComponent;

  @ViewChild('ejecutivo', { static: false })
  private lovUsuarioEjecutivo: LovUsuariosComponent;

  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];
  public ltablaamortizacion: SelectItem[] = [{ label: '...', value: null }];

  public lorigenfondos: SelectItem[] = [{ label: '...', value: null }];
  public ldestinofondos: SelectItem[] = [{ label: '...', value: null }];
  public ltipocredito: SelectItem[] = [{ label: '...', value: null }];

  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any = [];
  public lfrecuenciasproducto = [];

  public lclasegarantia: SelectItem[] = [{ label: '...', value: null }];

  public pagoVencimiento = false;
  public diaPago = true;
  public cuotaRequerido = null;

  public minDateValue = null;
  public maxDateValue = null;



  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSolicitud', 'TCARSOLICITUD', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.finiciopagos = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk = null;
    this.registro.cmodulo = 7;
    this.registro.cmoneda = 'USD';
    this.registro.clasegarantiaccatalogo = 9380;
    this.registro.firmaconcodeudor = false;
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
    this.ltipoproducto = [];
    if (this.registro.cproducto !== undefined && this.registro.cproducto !== null) {
      this.fijarListaTipoProducto(this.registro.cproducto);
    }
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
    // consulta.addSubquery('TcarProducto', 'ctipocredito', 'ctipocredito', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto'); //Tomar de la solicitud
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
    consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tipodepersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');

    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'ngestor', 'i.pk.cpersona = t.cpersonagestor and i.pk.ccompania = t.ccompania ');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nejecutivo', 'i.pk.cpersona = (select u.cpersona from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuarioejecutivo and i.pk.ccompania = t.ccompania)');

    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  habilitarEdicion() {
    if (this.estaVacio(this.mfiltros.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return false;
    }
    if (!this.validaFiltrosRequeridos()) {
      return false;
    }
    return super.habilitarEdicion();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (this.registro && this.estaVacio(this.registro.clasegarantiaccatalogo)) {
      this.registro.clasegarantiaccatalogo = 9380;
    }
    if (this.mfiltros.pk !== 0) {
      this.fijarListaTipoProducto(this.registro.cproducto);
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public actualizaFrecuencia() {
    if (!this.estaVacio(this.registro.cfrecuecia) && this.registro.cfrecuecia === 0) {
      this.pagoVencimiento = true;
    } else {
      this.pagoVencimiento = false;
    }
    this.registro.numerocuotas = null;
    this.mcampos.plazo = null;
    this.registro.mdatos.finiciopagos = null;

    this.actualizaFechaInicioFinFrecuencia();
  }

  public actualizaFechaInicioFinFrecuencia() {
    if (this.estaVacio(this.registro.cfrecuecia)) {
      this.mostrarMensajeError('FRECUENCIA REQUERIDA');
      return;
    }

    let regFrecuencia: any = this.obtenerRegistroFrecuencia(this.registro.cfrecuecia);
    let fInicio = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    let fFin = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    fInicio.setDate(fInicio.getDate() + regFrecuencia.diasmin - 1);
    fFin.setDate(fFin.getDate() + regFrecuencia.diasmax - 1);

    this.minDateValue = fInicio;
    this.maxDateValue = fFin;
  }

  private obtenerRegistroFrecuencia(cfrecuecia) {
    for (const item of this.lfrecuenciasproducto) {
      if (item.pk.cfrecuecia === cfrecuecia) {
        return item;
      }
    }
    return null;
  }

  public actualizaFiniciopagos() {
    this.diaPago = true;
    if (!this.estaVacio(this.registro.mdatos.finiciopagos)) {
      this.registro.diapago = null;
      this.diaPago = false;
    }
  }

  public ingresaPlazo() {
    if (!this.estaVacio(this.mcampos.plazo)) {
      this.registro.numerocuotas = 1;
    }
  }

  public ingresaCuotas() {
    if (!this.estaVacio(this.registro.numerocuotas)) {
      this.mcampos.plazo = null;
    }
  }

  public numCuotaRequerido() {
    if (this.estaVacio(this.registro.valorcuota) || this.registro.valorcuota <= 0) {
      this.cuotaRequerido = true;
    }
    this.cuotaRequerido = false;
  }

  limpiar() {
    this.registro.ctipoproducto = null;
    if (this.ltipoproducto.length > 1) {
      this.ltipoproducto = [{ label: '...', value: null }];
    }
    this.registro.cfrecuecia = null;
    this.registro.ctabla = null;
    this.registro.cbasecalculo = null;
    this.registro.tasa = null;
    this.registro.periodicidadcapital = null;
    this.registro.mesnogeneracuota = null;
  }

  public mostrar(event: any): any {
    if (this.estaVacio(this.registro.ctipoproducto)) {
      return;
    }
    this.consultarDatosPrestamo();
  }

  /**
   * Consuta informacion del producto de cartera.
   */
  public cambiarTipoProducto(event: any): any {
    if (this.registro.cproducto === undefined || this.registro.cproducto === null) {
      this.limpiar();
      return;
    }
    this.fijarListaTipoProducto(Number(event.value));
    this.llenaListaTipoProductoDefault(this.ltipoproducto, this.componentehijo);
    this.consultarDatosPrestamo();
  }

  fijarListaTipoProducto(cproducto: any) {
    if (this.ltipoproducto.length > 1) {
      this.ltipoproducto = [{ label: '...', value: null }];
    }
    //  this.ltipoproducto.push({ label: '...', value: null });
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
          this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
        }
      }
    }
  }

  public llenaListaTipoProductoDefault(pLista: any, componentehijo = null) {
    if (pLista.length === 0) {
      this.limpiar();
      componentehijo.mostrarMensajeError('NO EXISTE DATOS DE TIPO PRODUCTO PARA EL PRODUCTO SELECCIONADO');
      return;
    }
    componentehijo.registro.ctipoproducto = pLista[0].value;
  }

  public consultarDatosPrestamo() {
    const tipoProductoComponent = new TipoProductoComponent(this.router, this.appService);
    tipoProductoComponent.mfiltros.pk_cmodulo = 7;
    tipoProductoComponent.mfiltros.pk_cproducto = this.registro.cproducto;
    tipoProductoComponent.mfiltros.pk_ctipoproducto = this.registro.ctipoproducto;
    tipoProductoComponent.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOCARTERA';
    tipoProductoComponent.rqConsulta.cmoneda = 'USD';
    const contipoProducto = tipoProductoComponent.crearDtoConsulta();

    this.appService.dtoServicios.ejecutarConsultaRest(tipoProductoComponent.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.manejaRespuestaDatosProductoCartera(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  /**Manejo respuesta de ejecucion de login. */
  private manejaRespuestaDatosProductoCartera(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK' && resp.TIPOPRODUCTO !== undefined) {
      const tp = resp.TIPOPRODUCTO[0];
      this.registro.cfrecuecia = tp.mdatos.cfrecuencia;
      this.registro.ctabla = tp.mdatos.ctabla;
      this.registro.cbasecalculo = tp.mdatos.cbasecalculo;
      this.registro.tasa = tp.mdatos.tasa;
      this.registro.periodicidadcapital = tp.mdatos.periodicidadcapital;
      this.registro.mesnogeneracuota = tp.mdatos.mesnogeneracuota;
      this.registro.mdatos.ctipoproducto = tp.mdatos.ctipoproducto;
    }
  }

  mostrarLovGestor(): void {
    this.lovUsuarioGestor.showDialog();
  }

  public fijarLovGestor(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersonagestor = reg.registro.mdatos.cpersona;
      this.registro.mdatos.ngestor = reg.registro.mdatos.npersona;
    }
  }

  mostrarLovEjecutivo(): void {
    this.lovUsuarioEjecutivo.showDialog();
  }

  public fijarLovEjecutivo(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cusuarioejecutivo = reg.registro.mdatos.cusuario;
      this.registro.mdatos.nejecutivo = reg.registro.mdatos.npersona;
    }
  }

  postQueryCatalogos(resp) {
    this.lfrecuenciasproducto = resp.FRECUENCIAS;
    this.lfrecuenciainteres = [{ label: '...', value: null }];

    if (!this.estaVacio(resp.FRECUENCIAS)) {
      for (const item of resp.FRECUENCIAS) {
        this.lfrecuenciainteres.push({ label: item.mdatos.nfrecuencia, value: item.pk.cfrecuecia });
      }
      this.actualizaFechaInicioFinFrecuencia();
    }
  }
}
