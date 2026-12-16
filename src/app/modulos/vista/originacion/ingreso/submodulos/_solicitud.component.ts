import { SolicitudDatosComponent } from './solicituddatos/componentes/_solicitudDatos.component';
// import { LovOperacionVistaComponent } from './../../../lov/operacion/componentes/lov.operacionVista.component';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { LovOperacionVistaComponent } from '@cima/modulos/vista/lov/operacion/componentes/lov.operacionVista.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { CabeceraComponent } from '../componentes/cabecera.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { FirmantesComponent } from './firmantes/componentes/_firmantes.component';

@Component({
  selector: 'app-solicitud',
  templateUrl: '_solicitud.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovOperacionVistaComponent, JasperModule]
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovOperacionVistaComponent, { static: false })
  private lovOperacionVista: LovOperacionVistaComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  public lmoneda: any = [];
  public listatotal: any[];
  public lcotasacumaux: any = [];
  public lproductototal: any[];
  public ltipoproductototal: any = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public ltipocondiciongiro: SelectItem[] = [{ label: '...', value: null }];
  public tienetasapreferencial = false;
  public escuentaacumulacion = false;
  @Input()
  condicionGiro: BaseComponent;
  @Input()
  acumulacion: BaseComponent;
  @Input()
  cabecera: CabeceraComponent;
  @Input()
  datos: SolicitudDatosComponent;
  @Input()
  firmantes: FirmantesComponent;

  @Output()
  cambioEstadoFirmaDigital = new EventEmitter();

  public desabilita = false;
  public esmayoredad = false;
  public tipopersona = 'N';
  public tienecertaportacion = false;
  public validarcertificadoAportacion = false;
  public validardebitopago = false;
  public validarcancelacredito = false;
  public vertabla = false;
  public mostrarTabla = false;
  public informacionadicional = false;
  private montodepositoinicialproducto = 0;
  public controlEdad = false;
  public esobligatoriodebitoautomatico = true;
  public cproducto: number = 2; // ahorro programado
  public ctipoproducto: number = 3; // ahorro programado empleado
  public cproductoseleccionado: number;
  public ctipoproductoseleccionado: number;

  public mtotales: any = {};
  public digitalizarDocumentos: boolean = false;

  nombreUsuarioEjecutivoSeleccionado: string;
  public cUsuarioAutorizado: boolean;
  public cUsuarioSolicitudVista: String;

  public cproductoProgramado = 0;
  public selectfirma: boolean = true;
  public codfirma = 0;;

  @ViewChild('simulacion', { static: false })
  public jasper: JasperComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolicitud', 'TVISSOLICITUD', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.cUsuarioSolicitudVista = this.appService.dtoServicios.mradicacion['cu'];
  }

  ngAfterViewInit() {
    this.digitalizarDocumentos = environment.TVIS_DIG_DOCUMENTO;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk = 0;
    this.registro.cmoneda = 'USD';
    this.registro.retieneestadocuenta = false;
    this.registro.manejalibreta = true;
    this.registro.manejahuella = false;
    this.registro.deseasersocio = false;
    this.acumulacion.registro.debitoautomatico = true;
    this.acumulacion.registro.renovable = false;
    this.acumulacion.registro.cancelacionencuenta = false;
  }

  actualizar() {
    this.cabecera.mostrarTabs = false;
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    // Inicializa las variables del componente solicitudDatos
    this.datos.registro.tarjetadebito = false;
    this.datos.registro.bancaweb = false;
    this.datos.registro.bancamovil = false;
    this.datos.registro.seguros = false;

    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    this.mfiltros.pk = csolicitud;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (this.registro !== undefined && this.registro.cpersona !== undefined) {
      this.mcampos.cpersona = this.registro.cpersona;
      this.mcampos.nombre = this.registro.mdatos.npersona;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

    if (this.registro.esnuevo) {
      this.registro.cpersona = this.mcampos.cpersona;
    }
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();

  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    const bytes = resp.reportebyte;
    if (resp.cod === 'OK' && bytes) {
      this.jasper.bytesPdf = bytes;
      this.jasper.mostrarDialogoGenerico = true;
      this.cabecera.rqMantenimiento.mdatos.generarreporte = false;
    }
    super.postCommitEntityBean(resp, dtoext);

  }

  manejaRetieneEstadoCuenta(event: any) {
    if (!event.checked) {
      this.registro.cagenciaretencion = null;
      this.registro.csucursalretencion = null;
    }
  }

  consultaProducto(): any {
    this.mfiltros.pk_cmodulo = 5;
    this.mfiltros.permitesolicitud = true;
    this.rqConsulta.cmoneda = this.registro.cmoneda;
    if (this.tipopersona === 'N' && !this.esmayoredad) {
      this.mfiltros.personanatural = true;
      this.mfiltros.menoredad = true;
    }
    if (this.tipopersona === 'N' && this.esmayoredad) {
      this.mfiltros.personanatural = true;
    }
    if (this.tipopersona !== 'N') {
      this.mfiltros.personajuridica = true;
    }
    this.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOVISTA';
    const consultaTipoProd = super.crearConsulta('TvisProducto', 'Y', 't.nombre', this.mfiltros, {});
    consultaTipoProd.cantidad = 500;
    this.addConsultaPorAlias('TIPOPRODUCTO', consultaTipoProd);

    const mFiltroUsuarios = { 't.pk.codigo =': "'DAQUIMOVILSOLICITUDVISTA'" };
    const consUsuarios = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mFiltroUsuarios);
    this.addConsultaPorAlias('USUARIOSOLICITUDVISTA', consUsuarios);

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe({
        next: resp => {
          this.manejaRespuestaDatosProducto(resp);
          this.validarUsuariosSolicitudVista(resp);
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      });

  }

  /**Manejo respuesta de ejecucion de login. */
  private manejaRespuestaDatosProducto(resp: any) {
    if (resp.cod === 'OK') {
      this.lproductototal = resp.PRODUCTO;
      this.ltipoproductototal = resp.TIPOPRODUCTO;

      this.llenarProducto();
    }
  }

  llenarProducto() {
    this.lproducto = [{ label: '...', value: null }];
    for (const i in this.lproductototal) {
      if (this.lproductototal.hasOwnProperty(i)) {
        const reg: any = this.lproductototal[i];
        this.lproducto.push({ label: reg.nombre, value: reg.pk.cproducto });
      }
    }
  }

  // Filtra tipos de productos asociados a un producto y valida la edad solo para personas naturales.
  public filtrarTipoProducto(cproducto: any) {
    this.ltipoproducto = [];
    this.registro.ctipoproducto = null;

    if (this.tipopersona === 'N' && this.estaVacio(this.mcampos.edad)) {
      this.mostrarMensajeError('FECHA DE NACIMIENTO NO DEFINIDA EN TPERNATURAL');
      return;
    }

    // Itera sobre la lista completa de tipos de producto
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];

        // Verifica si el producto seleccionado coincide
        if (reg.pk.cproducto === cproducto) {

          // Si el tipo de persona es 'N' (persona natural), aplicamos las validaciones de edad
          if (this.tipopersona === 'N') {
            // Truncar la edad del cliente a su parte entera
            const edadCliente = Math.floor(this.mcampos.edad);  // Ejemplo: 18.94 se convierte en 18

            const edadminima = reg.edadminima;
            const edadmaxima = reg.edadmaxima;

            // Verifica las condiciones:
            // - Si edadminima o edadmaxima es null, se debe mostrar el tipo de producto
            // - Si ambos campos están definidos, verifica si la edad del cliente está en el rango
            if (
              (edadminima == null || edadmaxima == null) ||
              (edadCliente >= edadminima && edadCliente <= edadmaxima)
            ) {
              // Agrega el tipo de producto a la lista si cumple las condiciones
              this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
            }
          } else {
            // Si no es persona natural (persona jurídica), simplemente agrega el tipo de producto
            this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
          }
        }
      }
    }

    // Si hay tipos de productos disponibles, selecciona el primero por defecto
    if (this.ltipoproducto.length > 0) {
      this.registro.ctipoproducto = this.ltipoproducto[0].value;
      this.cambiarTipoProducto(this.ltipoproducto[0].value);
    }


    if (this.cproductoProgramado === cproducto) {
      this.selectfirma = false;
      this.condicionGiro.registro.ctipoinstruccion = this.codfirma;
      this.firmantes.actualizarCampoRelacion(this.codfirma);
      this.cabecera.mostrarTabPerfil = true;
      this.cabecera.mostrarTabBeneficiario = true;
      this.cabecera.mostrarTabOrigenFondos = true;
    } else {
      this.selectfirma = true;
      this.cabecera.mostrarTabPerfil = false;
      this.cabecera.mostrarTabBeneficiario = false;
      this.cabecera.mostrarTabOrigenFondos = this.tipopersona !== 'J';
    }
    // return this.validarcertificadoAportacion = false;
  }

  cambiarTipoProducto(ctipoproducto: number) {
    let tvp: any;
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg.pk.cproducto === this.registro.cproducto && reg.pk.ctipoproducto === ctipoproducto) {
          tvp = reg;
          break;
        }
      }
    }
    this.manejaProductoVista(tvp);
    this.validarDebitoAutomaticoObligatorio(tvp);
  }

  private manejaProductoVista(tvistipoproducto: any) {

    this.registro.tipooperacion = tvistipoproducto.mdatos.tipooperacion;
    this.montodepositoinicialproducto = tvistipoproducto.mdatos.montodepositoinicial;
    this.registro.montodepositoinicial = tvistipoproducto.mdatos.montodepositoinicial;
    this.mcampos.montocertificadoaportacion = tvistipoproducto.mdatos.montocertificadoaportacion;
    this.mcampos.mincuotasacum = tvistipoproducto.mdatos.mincuotasacum;
    this.mcampos.escuentaacumulacion = tvistipoproducto.mdatos.escuentaacumulacion;

    // Mostrar informacion adicional
    if (tvistipoproducto.inresadatosadicionales === true) {
      this.informacionadicional = true;
    } else {
      this.informacionadicional = false;
    }

    if ((this.estaVacio(this.esmayoredad)) && !this.esmayoredad || this.tienecertaportacion || !this.registro.deseasersocio) {
      if (!this.estaVacio(this.registro.montodepositoinicial) && !this.estaVacio(this.mcampos.montocertificadoaportacion) && this.registro.montodepositoinicial > this.mcampos.montocertificadoaportacion) {
        this.registro.montodepositoinicial = this.montodepositoinicialproducto - this.mcampos.montocertificadoaportacion;
      }
    }
    this.tienetasapreferencial = tvistipoproducto.mdatos.tienetasapreferencial;
    this.escuentaacumulacion = tvistipoproducto.mdatos.escuentaacumulacion;
    if (this.estaVacio(this.registro.ctipoproducto)) {
      this.registro.ctipoproducto = tvistipoproducto.pk.ctipoproducto;
    }
    this.validarcertificadoAportacion = this.validarMontoCertificadoAportacion(this.mcampos.montocertificadoaportacion);

  }

  manejaQuiereSersocio(event: any) {
    if (!event.checked) {
      if (!this.esmayoredad || this.tipopersona !== 'N' || this.tienecertaportacion || !this.registro.deseasersocio) {
        if (!this.estaVacio(this.registro.montodepositoinicial) && !this.estaVacio(this.mcampos.montocertificadoaportacion)) {
          this.registro.montodepositoinicial = this.montodepositoinicialproducto - this.mcampos.montocertificadoaportacion;
        }
        if (!this.estaVacio(this.mcampos.escuentaacumulacion) && this.mcampos.escuentaacumulacion === 1) {
          this.registro.montodepositoinicial = this.montodepositoinicialproducto;
        }
      }
    } else {
      if ((!this.estaVacio(this.esmayoredad) && this.esmayoredad || this.tipopersona !== 'N') && !this.tienecertaportacion && this.registro.deseasersocio) {
        if (!this.estaVacio(this.registro.montodepositoinicial) && !this.estaVacio(this.mcampos.montocertificadoaportacion)) {
          this.registro.montodepositoinicial = this.montodepositoinicialproducto;
        }
      }
    }
  }

  public cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
  }

  mostrarLovUsuarios(): void {
    this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.lovUsuarios.mostrarSucursal = false;
    this.lovUsuarios.consultar();
    this.lovUsuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cusuarioejecutivo = reg.registro.mdatos.cusuario;
      this.nombreUsuarioEjecutivoSeleccionado = reg.registro.mdatos.npersona;
    }
  }

  private validarMontoCertificadoAportacion(montocertificadoaportacion: number): boolean {
    if (this.mcampos.montocertificadoaportacion === 0 || this.mcampos.montocertificadoaportacion === undefined) {
      return false;
    }
    return true;
  }

  private debitoAutomatico(event: any): boolean {
    if (!event.checked) {
      if (!this.validarcancelacredito) {
        this.acumulacion.registro.coperaciondebitoopagao = null;
      }
      return this.validardebitopago = false;
    } else {
      return this.validardebitopago = true;
    }
  }

  private cancelacionCredito(event: any): boolean {
    if (!event.checked) {
      if (!this.validardebitopago) {
        this.acumulacion.registro.coperaciondebitoopagao = null;
      }
      return this.validarcancelacredito = false;
    } else {
      this.acumulacion.registro.renovable = false;
      return this.validarcancelacredito = true;
    }
  }

  private manejarRenovable(event: any) {
    if (event.checked) {
      this.acumulacion.registro.cancelacionencuenta = false;
      this.validarcancelacredito = false;
      if (!this.validardebitopago && !this.validarcancelacredito) {
        this.acumulacion.registro.coperaciondebitoopagao = null;
      }
    }
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionVista(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\',\'INA\')';
    this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;

    if (!this.lovOperacionVista.consulto) {
      this.lovOperacionVista.consultar();
    }
    this.lovOperacionVista.showDialog();

  }

  /**Retorno de lov de operacion a la vista. */
  fijarLovOperacionSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.coperacion = reg.registro.coperacion;
      this.acumulacion.registro.coperaciondebitoopagao = reg.registro.coperacion;
      // this.registro.coperacionvista = reg.registro.coperacion;
    }

  }

  public mostrarAcumulacionCuotas() {
    this.mostrarTabla = true;
    this.lcotasacumaux = this.cabecera.listaacumulacion;
    this.sumaTotal(this.lcotasacumaux);
    var sum = this.sumaTotales(this.lcotasacumaux, this.lcotasacumaux.valorpactado);
  }

  public sumaTotal(lcotasacum: any) {
    var sumavalorpac: number = 0;
    var sumainteres: number = 0;
    for (const i in lcotasacum) {
      if (lcotasacum.hasOwnProperty(i)) {
        const reg: any = lcotasacum[i];
        sumavalorpac += reg.valorpactado;
        sumainteres += reg.interes;
      }
    }
    this.registro.mdatos.sumavalorpac = sumavalorpac;
    this.registro.mdatos.motoparainteres = sumainteres;
  }

  public BuscarNombreProducto(cProducto) {
    let nombreProducto = "";
    console.log(cProducto);

    this.lproductototal.forEach(producto => {
      if (producto.pk.cproducto == cProducto)
        nombreProducto = producto.nombre;
    });
    return nombreProducto;
  }

  public BuscarNombreTipoProducto(cProducto, cTipoProducto) {
    let nombreProducto = "";
    this.ltipoproductototal.forEach(productoDetalle => {
      if (productoDetalle.pk.cproducto == cProducto && productoDetalle.pk.ctipoproducto == cTipoProducto)
        nombreProducto = productoDetalle.nombre;
    });
    return nombreProducto;
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '5/sim_aho_programado.jasper';
    this.jasper.nombreArchivo = 'TABLA_AHORRO_PROGRAMADO';
    this.cabecera.rqMantenimiento.mdatos.generarreporte = true;
    this.jasper.agregarparametrosgenerales();
    this.jasper.agregarParametrosCore();
    this.cabecera.rqMantenimiento.mdatos.parametros = this.jasper.parametros;

    this.cabecera.simular();
  }

  /**
   * Metodo encargado de validar si el campo debitoautomatico sea opcional (que pueda controlar el usuario) para
   * ahorro programado empleado
   * @param tvistipoproducto
   */
  validarDebitoAutomaticoObligatorio(tvistipoproducto: any) {
    this.ctipoproductoseleccionado = tvistipoproducto.pk.ctipoproducto;
    this.cproductoseleccionado = tvistipoproducto.pk.cproducto;
    if (this.cproductoseleccionado === this.cproducto && this.ctipoproductoseleccionado === this.ctipoproducto) {
      this.esobligatoriodebitoautomatico = false;
      this.acumulacion.registro.debitoautomatico = false;
    } else {
      this.esobligatoriodebitoautomatico = true;
      this.acumulacion.registro.debitoautomatico = true;
    }
  }

  cambioEstadoFirma(event: any) {
    this.cambioEstadoFirmaDigital.emit(event.checked);
  }

  quitarEspacios() {
    this.registro.nombre = (this.registro.nombre !== undefined && this.registro.nombre != null) ? this.registro.nombre.trim() : this.registro.nombre;
  }

  validarUsuariosSolicitudVista(resp: any) {
    if (resp.USUARIOSOLICITUDVISTA != null) {
      let usuariosAutorizados = resp.USUARIOSOLICITUDVISTA.texto != null ? resp.USUARIOSOLICITUDVISTA.texto : "";
      let lUsuariosAutorizados = usuariosAutorizados.split(",");
      lUsuariosAutorizados.forEach((usuario: String) => {
        if (usuario == this.cUsuarioSolicitudVista) {
          this.cUsuarioAutorizado = true;
        }
      });
    }
  }

  actualizarTipoRelacionFirma(ctipoinstruccion: any) {
    this.firmantes.actualizarCampoRelacion(ctipoinstruccion);
  }

  habilitarCondicionesFirma() {
    if (this.tipopersona != 'N') {
      return false;
    } else {
      return !this.esmayoredad || !this.selectfirma
    }
  }

}
