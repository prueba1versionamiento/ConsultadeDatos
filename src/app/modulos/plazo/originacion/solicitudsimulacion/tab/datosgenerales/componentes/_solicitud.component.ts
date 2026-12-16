import { Component, OnInit, AfterViewInit, ViewChild, Input, EventEmitter, Output } from '@angular/core';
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

  @Output() onlimpiarlregistro = new EventEmitter();

  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public lfrecuencias = [];
  public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];
  public ltablaamortizacion: SelectItem[] = [{ label: '...', value: null }];

  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal: any = [];
  public tasaoriginal = 0; // tasa original del producto se utiliza para validar el margen de negociacion.
  private ltasas: any = []; // lista de tasas de un producto seleccionado.
  public regtasa: any;
  public pagoVencimiento = true;
  public datosProspectado: any = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaSolicitud', 'TPLASOLICITUD', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.finiciopagos = null;
    this.mcampos.montorenovacion = 0;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk = null;
    this.registro.cmodulo = 6;
    this.registro.monto = 0;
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
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona');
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
    this.registro.numerocuotas = null;
    this.registro.plazo = null;
    if (!this.estaVacio(this.registro.cfrecuecia) && this.registro.cfrecuecia === 0) {
      this.pagoVencimiento = true;
      this.registro.numerocuotas = 1;
    } else {
      this.pagoVencimiento = false;
    }
  }

  public calcularCuotas() {
    let numdias = 0;
    if (this.estaVacio(this.registro.plazo)) {
      this.registro.numerocuotas = 1;
      return;
    }

    for (const i in this.lfrecuencias) {
      if (this.lfrecuencias.hasOwnProperty(i)) {
        const reg: any = this.lfrecuencias[i];
        if (reg !== undefined && reg.pk === this.registro.cfrecuecia) {
          numdias = reg.dias;
        }
      }
    }
    let numcuotas = Math.trunc(this.registro.plazo / numdias);
    const modulo = this.registro.plazo % numdias;
    const media = Math.trunc(numdias / 2);
    if (modulo >= media) {
      numcuotas = numcuotas + 1;
    }
    this.registro.numerocuotas = numcuotas;

    if (!this.estaVacio(this.registro.monto)) {
      this.calcularTasa();
    }
  }

  public actualizaRenovacion() {
    if (!this.estaVacio(this.registro.renovable) && this.registro.renovable === false) {
      this.registro.capitalizaintereses = false;
    }
  }

  limpiar() {
    this.registro.ctipoproducto = null;
    this.ltipoproducto = [];
    this.registro.cfrecuecia = null;
    this.registro.ctabla = null;
    this.registro.cbasecalculo = null;
    this.registro.tasa = null;
  }

  public mostrar(event: any): any {
    if (this.estaVacio(this.registro.ctipoproducto)) {
      return;
    }
    this.consultarDatosProducto();
  }

  /**
   * Consuta informacion del producto de cartera.
   */
  public cambiarTipoProducto(event: any): any {
    if (this.registro.cproducto === undefined || this.registro.cproducto === null) {
      this.limpiar();
      return;
    }
    this.registro.efectivo = null;
    this.registro.monto = null;
    this.registro.plazo = null;
    this.fijarListaTipoProducto(Number(event.value));
    this.llenaListaTipoProductoDefault(this.ltipoproducto, this.componentehijo);
    this.consultarDatosProducto();
    this.onlimpiarlregistro.emit();
  }

  fijarListaTipoProducto(cproducto: any) {
    if (this.ltipoproducto.length > 1 || this.ltipoproducto.length === 0) {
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
    if (pLista.length === 0 || pLista.length === 1) {
      this.limpiar();
      componentehijo.mostrarMensajeError('NO EXISTE DATOS DE TIPO PRODUCTO PARA EL PRODUCTO SELECCIONADO');
      return;
    }
    componentehijo.registro.ctipoproducto = pLista[1].value;
  }

  public consultarDatosProducto() {
    const tipoProductoComponent = new TipoProductoComponent(this.router, this.appService);
    tipoProductoComponent.mfiltros.pk_cmodulo = 6;
    tipoProductoComponent.mfiltros.pk_cproducto = this.registro.cproducto;
    tipoProductoComponent.mfiltros.pk_ctipoproducto = this.registro.ctipoproducto;
    tipoProductoComponent.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOPLAZO';
    tipoProductoComponent.rqConsulta.cmoneda = 'USD';
    const contipoProducto = tipoProductoComponent.crearDtoConsulta();

    this.appService.dtoServicios.ejecutarConsultaRest(tipoProductoComponent.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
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
    const msgs = [];
    if (resp.cod === 'OK' && resp.TIPOPRODUCTO !== undefined) {
      const tp = resp.TIPOPRODUCTO[0];
      this.registro.cfrecuecia = tp.mdatos.cfrecuencia;
      this.registro.interesanticipado = tp.mdatos.interesanticpado;
      this.registro.renovable = false;
      this.registro.capitalizaintereses = false;
      this.registro.ctabla = tp.mdatos.ctabla;
      this.registro.cbasecalculo = tp.mdatos.cbasecalculo;
      this.registro.cmoneda = tp.mdatos.cmoneda;
      this.registro.mdatos.plazominimo = tp.mdatos.plazominimo;
      this.registro.mdatos.plazomaximo = tp.mdatos.plazomaximo;
      this.registro.tasa = 0;
      this.ltasas = tp.mdatos.ltasas;

      // frecencias del produto
      const laux = tp.mdatos.lfrecprod;
      laux.sort((obj1, obj2) => obj1.mdatos.nfrecuencia > obj1.mdatos.nfrecuencia ? 1 : -1);
      let llenofrecuencia = false;
      this.lfrecuenciainteres = [];
      for (const item of laux) {
        if (!llenofrecuencia) {
          this.registro.cfrecuecia = item.pk.cfrecuecia;
          llenofrecuencia = true;
        }
        this.lfrecuenciainteres.push({ label: item.mdatos.nfrecuencia, value: item.pk.cfrecuecia });
      }

      if (this.registro.cfrecuecia !== 0) {
        this.pagoVencimiento = false;
        this.registro.numerocuotas = null;
      } else {
        this.pagoVencimiento = true;
        this.registro.numerocuotas = 1;
      }
    }
  }

  public sumarMontos() {
    this.registro.monto = 0;
    if (this.tran == 101) {
      this.registro.debito = (this.registro.debito <= this.mcampos.montorenovacion) ? this.registro.debito : this.mcampos.montorenovacion;
    } else {
      this.registro.renovacion = this.mcampos.montorenovacion;
    }

    if (!isNaN(this.registro.efectivo)) {
      this.registro.monto = this.registro.monto + this.registro.efectivo;
    }
    if (!isNaN(this.registro.cheques)) {
      this.registro.monto = this.registro.monto + this.registro.cheques;
    }
    if (!isNaN(this.registro.debito)) {
      this.registro.monto = this.registro.monto + this.registro.debito;
    }
    if (!isNaN(this.registro.renovacion)) {
      this.registro.monto = this.registro.monto + this.registro.renovacion;
    }
    if (!this.estaVacio(this.registro.montodisminucionrenovacion)) {
      this.registro.monto = this.registro.monto - this.registro.montodisminucionrenovacion;
      if (this.tran == 101) {
        this.registro.debito = Number(this.registro.monto.toFixed(2));
      } else {
        this.registro.renovacion = Number(this.registro.monto.toFixed(2));
      }
    }

    this.registro.monto = Number(this.registro.monto.toFixed(2));

    this.calcularTasa();
  }

  public calcularTasa() {
    if (this.estaVacio(this.registro.plazo) || this.estaVacio(this.registro.monto)) {
      return
    }
    let tasa = 0;
    const monto = this.registro.monto;
    const plazo = parseInt(this.registro.plazo.toString());
    for (const i in this.ltasas) {
      if (this.ltasas.hasOwnProperty(i)) {
        const reg: any = this.ltasas[i];
        if (plazo >= reg.plazominimo && plazo <= reg.plazomaximo && monto >= reg.montominimo && monto <= reg.montomaximo) {
          tasa = reg.mdatos.tasa;
          this.regtasa = reg;
        }
      }
    }
    this.tasaoriginal = tasa; // tasa original sin cambios por parte del usuario.
    this.registro.tasa = tasa;
  }

  validaAsesorMensaje() {
    this.validaAsesor(this.datosProspectado);
  }

  validaAsesor(resp: any) {
    if (resp !== null && resp !== undefined) {
      this.datosProspectado = resp;
      let fechaIngreso = new Date(parseInt(this.datosProspectado.fingreso)).toLocaleDateString('en-GB');
      if (this.datosProspectado.csolicitudproceso !== null && this.datosProspectado.csolicitudproceso !== undefined) {
        if (this.datosProspectado.cusuarioasesor !== this.appService.dtoServicios.mradicacion.cusuario) {
          /** Se valida el rol del cusuarioasesor sea asesor de captaciones: 48*/
          if (this.datosProspectado.crol === null) {
            if (this.datosProspectado.cusuarioasesor !== null && this.datosProspectado.cusuarioasesor !== undefined) {
              /** Si el usuario asesor no tiene el rol correspondiente se muestra la prospección asignada al asesor de captaciones
               * vinculada a la agencia
              */
              this.mostrarMensajeWarn("Prospección fue ingresada por el usuario: " + this.datosProspectado.asesorsucursal
                + " Fecha ingreso: " + fechaIngreso
                + " Estado: " + this.datosProspectado.estadoproceso);
            } else {
              /** Si no tiene el rol y la agencia no tiene asesor asignado se deberá mostrar el mensaje de error */
              this.mostrarMensajeError("NO EXISTE ASESOR DE CAPTACIONES ASIGNADO A LA SUCURSAL " + this.datosProspectado.csucursal);
            }
          } else {
            this.mostrarMensajeWarn("Prospección fue ingresada por el usuario: " + this.datosProspectado.cusuarioasesor
              + " Fecha ingreso: " + fechaIngreso
              + " Estado: " + this.datosProspectado.estadoproceso);
          }
        } else {
          if (this.datosProspectado.crol !== 48) {
            this.mostrarMensajeWarn("Prospección fue ingresada por el usuario: " + this.datosProspectado.asesorsucursal
              + " Fecha ingreso: " + fechaIngreso
              + " Estado: " + this.datosProspectado.estadoproceso);
          }
        }
      }
    }
  }
}
