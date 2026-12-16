import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { TipoProductoComponent } from '../../../../../../generales/tipoproducto/componentes/tipoProducto.component';

@Component({
  selector: 'app-solicitud',
  template: '',
  standalone: true
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];
  public ltablaamortizacion: SelectItem[] = [{ label: '...', value: null }];

  public lorigenfondos: SelectItem[] = [{ label: '...', value: null }];
  public ldestinofondos: SelectItem[] = [{ label: '...', value: null }];
  public ltipocredito: SelectItem[] = [{ label: '...', value: null }];
  public lsegmentos: SelectItem[] = [{ label: '...', value: null }];

  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any = [];
  public lfrecuenciasproducto = [];

  public pagoVencimiento = false;
  public diaPago = true;
  public cuotaRequerido = null;
  public ltipoarreglo: SelectItem[] = [{ label: '...', value: null }];

  public minDateValue = null;
  public maxDateValue = null;
  public tipopersona = 'N';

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
  }

  // Inicia CONSULTA *********************
  consultar() {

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
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  validaGrabar() {
    return this.cuotaMontoCorrecto() && super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
  }

  public crearDtoMantenimiento(posicion: any) {
    const mantenimiento = super.getMantenimiento(posicion);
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

  public cuotaMontoCorrecto() {
    if ((this.estaVacio(this.registro.numerocuotas) || this.registro.numerocuotas <= 0) && (this.estaVacio(this.registro.valorcuota) || this.registro.valorcuota <= 0)) {
      this.mostrarMensajeError('NUMERO DE CUOTA O MONTO REQUERIDO');
      return false;
    }
    if ((!this.estaVacio(this.registro.numerocuotas) && this.registro.numerocuotas > 0) && (!this.estaVacio(this.registro.valorcuota) && this.registro.valorcuota > 0)) {
      this.mostrarMensajeError('EL NÚMERO Y MONTO DE CUOTA NO PUEDEN ESTAR LLENOS AL MISMO TIEMPO');
      return false;
    }
    return true;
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
    this.actualizar();
  }

  public mostrar(): any {
    if (this.estaVacio(this.registro.ctipoproducto)) {
      return;
    }
    this.consultarCatalogosAdicionales();
  }

  /**
   * Consuta informacion del producto de cartera.
   */
  public cambiarTipoProducto(): any {
    if (this.registro.cproducto === undefined || this.registro.cproducto === null) {
      this.limpiar();
      return;
    }
    this.fijarListaTipoProducto(this.registro.cproducto);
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
          if (this.tipopersona == "N" && reg.personanatural == true) {
            this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
          }
          if (this.tipopersona != "N" && reg.personajuridica == true) {
            this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
          }
        }
      }
    }
    this.registro.ctipoproducto = null;
    this.llenaListaTipoProducto(this.ltipoproducto, this.componentehijo);
    // this.consultarCatalogosAdicionales();
    // this.consultarDatosPrestamo();
  }

  fijarListaTipoProductoSinConsultarDatos(cproducto: any) {
    if (this.ltipoproducto.length > 1) {
      this.ltipoproducto = [{ label: '...', value: null }];
    }

    //  this.ltipoproducto.push({ label: '...', value: null });
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
          if (this.tipopersona == "N" && reg.personanatural == true) {
            this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
          }
          if (this.tipopersona != "N" && reg.personajuridica == true) {
            this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
          }
        }
      }
    }
    this.llenaListaTipoProducto(this.ltipoproducto, this.componentehijo);
  }

  public existeTipoProducto(ctipoproducto): boolean {
    let existe = false;
    for (const item of this.ltipoproducto) {
      if (item.value === ctipoproducto) {
        existe = true;
        break;
      }
    }
    return existe;
  }

  public llenaListaTipoProducto(pLista: any, componentehijo = null) {
    if (pLista.length <= 1) {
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

      this.registro.cfrecuecia = null;
      if (this.estaVacio(this.lfrecuenciainteres) || this.lfrecuenciainteres.length >= 1) {
        for (const item of this.lfrecuenciainteres) {
          if (item.value === tp.mdatos.cfrecuencia) {
            this.registro.cfrecuecia = tp.mdatos.cfrecuencia;
            break;
          }
        }
      }

      this.registro.ctabla = tp.mdatos.ctabla;
      this.registro.cbasecalculo = tp.mdatos.cbasecalculo;
      this.registro.tasa = tp.mdatos.tasa;
      this.registro.periodicidadcapital = tp.mdatos.periodicidadcapital;
      this.registro.mesnogeneracuota = tp.mdatos.mesnogeneracuota;
      this.registro.mdatos.csegmento = tp.mdatos.csegmento;

      this.llenaParametrosSolicitudFit();
    }
  }

  private llenaParametrosSolicitudFit() {
    this.registro.cfrecuecia = null;
    if (this.estaVacio(this.lfrecuenciainteres) || this.lfrecuenciainteres.length >= 1) {
      for (const item of this.lfrecuenciainteres) {
        if (item.value === this.mcampos.fitcfrecuencia) {
          this.registro.cfrecuecia = this.mcampos.fitcfrecuencia;
          this.actualizaFrecuencia();
          break;
        }
      }
    }
    if (!this.estaVacio(this.mcampos.fitctabla)) {
      this.registro.ctabla = this.mcampos.fitctabla;
    }

    if (!this.estaVacio(this.mcampos.fitdiapago)) {
      this.registro.diapago = this.mcampos.fitdiapago;
    }
    if (!this.estaVacio(this.mcampos.fitfiniciopagos)) {
      this.registro.mdatos.finiciopagos = this.integerToDate(this.mcampos.fitfiniciopagos);
      this.actualizaFiniciopagos();
    }
    if (!this.estaVacio(this.mcampos.fitplazo)) {
      this.mcampos.plazo = this.mcampos.fitplazo;
      this.ingresaPlazo();
    }
    if (!this.estaVacio(this.mcampos.fitnumerocuotas)) {
      this.registro.numerocuotas = this.mcampos.fitnumerocuotas;
    }
    if (!this.estaVacio(this.mcampos.fittasa)) {
      this.registro.tasa = this.mcampos.fittasa;
    }
    if (!this.estaVacio(this.mcampos.fitmonto)) {
      this.registro.montooriginal = this.mcampos.fitmonto;
    }
    if (!this.estaVacio(this.mcampos.fitvalorcuota)) {
      this.registro.valorcuota = this.mcampos.fitvalorcuota;
    }
    if (!this.estaVacio(this.mcampos.fitcuotasgracia)) {
      this.registro.cuotasgracia = this.mcampos.fitcuotasgracia;
    }

    if (!this.estaVacio(this.mcampos.fitctabla)) {
      if (this.registro.mdatos.finiciopagos < this.fechaactual) {
        this.registro.mdatos.finiciopagos = new Date(this.fechaactual.getFullYear(), this.fechaactual.getMonth() + 1, this.fechaactual.getDate())
        this.actualizaFiniciopagos();
      }
      this.componenteprincipal.grabarSimulacion();
    }
  }

  consultarCatalogosAdicionales(): void {
    this.encerarConsultaCatalogos();

    const mfiltrosFrec: any = { pk_cmodulo: 7, pk_cproducto: this.registro.cproducto, pk_ctipoproducto: this.registro.ctipoproducto, activo: true };
    const consultaFrec = super.crearConsulta('TcarProductoFrecuencias', 'Y', 't.pk.cfrecuecia', null, null, mfiltrosFrec);
    consultaFrec.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.pk.cfrecuecia');
    consultaFrec.cantidad = 100;
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.lfrecuenciainteres, null, 'pk.cfrecuecia', this.componentehijo, true, 'mdatos.nfrecuencia');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    this.lfrecuenciasproducto = resp.FRECUENCIAS;
    this.lfrecuenciainteres = [{ label: '...', value: null }];

    if (!this.estaVacio(resp.FRECUENCIAS)) {
      for (const item of resp.FRECUENCIAS) {
        this.lfrecuenciainteres.push({ label: item.mdatos.nfrecuencia, value: item.pk.cfrecuecia });
      }
    }
    this.consultarDatosPrestamo();
  }

  consultaProducto(): any {
    this.mfiltros.pk_cmodulo = 7;
    this.rqConsulta.cmoneda = this.registro.cmoneda;
    if (this.tipopersona === 'N') {
      this.mfiltros.personanatural = true;
    }
    if (this.tipopersona !== 'N') {
      this.mfiltros.personajuridica = true;
    }
    let filtros = this.clone(this.mfiltros);
    delete filtros.cpersona;
    this.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOCARTERA';
    const consultaTipoProd = super.crearConsulta('TcarProducto', 'Y', 't.nombre', filtros, {});
    consultaTipoProd.cantidad = 500;
    this.addConsultaPorAlias('TIPOPRODUCTOCAR', consultaTipoProd);

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.manejaRespuestaDatosProducto(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  /**Manejo respuesta de ejecucion de login. */
  private manejaRespuestaDatosProducto(resp: any) {
    if (resp.cod === 'OK') {
      this.registro.cproducto = null;
      this.limpiar();
      this.ltipoproductototal = resp.TIPOPRODUCTOCAR;
    }
  }


}
