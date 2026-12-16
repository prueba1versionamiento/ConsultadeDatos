import { Component, OnInit, AfterViewInit, Input, DoCheck, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta, DtoMantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { ImpresionService } from '../../../../../../../util/servicios/impresion.service';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ImprimirComponent } from '../../../../../../../util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-referencia-financiera',
  templateUrl: '_referenciaFinanciera.html',
  standalone: true,
  imports: [SharedModule, LovOperVistaComponent, LovPersonasComponent, JasperModule, ImprimirComponent]
})
export class ReferenciaFinancieraComponent extends BaseComponent implements OnInit, AfterViewInit, DoCheck {

  @ViewChild("LovOperVistaComponent", { static: false })
  private lovOperacionVista: LovOperVistaComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;


  @ViewChild("LovPersonasComponent", { static: true })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(ImprimirComponent, { static: false })
  public imprimir: ImprimirComponent;

  public total = 0;
  public ctransaccionReimpresion = 640;
  public ctransaccionImpresion = 1045;
  public listaCertificado = [];
  certificadoSeleccionado: any = null;
  public codigocertificado: any = {};

  public PRESTAMO = 1;
  public POLIZA = 2;

  public ltipoCertificado: SelectItem[] = [{ label: '...', value: null }];
  public lestadoCertificado: SelectItem[] = [{ label: '...', value: null }];

  public validartodos = false;
  public validaropcionesvarios = false;
  public editavista = false;
  public editaplazo = false;
  public editacartera = false;

  public TIPOMODULO = 'RF'; //REFERENCIA FINANCIERA


  constructor(router: Router, appService: AppService, public impresionService: ImpresionService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false, false);
    this.componentehijo = this;
  }

  @Input() totalActualiza: any;

  ngOnInit() {
    super.init();
    //this.mcampos.camposfecha.factualizacionpatrimonio = null;
    this.llenarTipoCertificado();
    this.llenarEstadoCertificado();
    this.consultar();
    this.rqMantenimiento.vistatitular = false;
    this.rqMantenimiento.vistatutor = false;
    this.rqMantenimiento.vistacotitular = false;

    // Agregar parametros cartera
    this.rqMantenimiento.carteradeudor = false;
    this.rqMantenimiento.carteracodeudor = false;
    this.rqMantenimiento.carteragarante = false;

    // Agregar parametros plazo
    this.rqMantenimiento.plazotitular = false;
    this.rqMantenimiento.plazobeneficiario = false;
    this.rqMantenimiento.plazocotitular == false;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.tran === this.ctransaccionReimpresion || this.tran === this.ctransaccionImpresion) {
      this.editable = false;
      return;
    }
    this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod == "OK") {
      if (!this.estaVacio(resp.LISTACERTIFICADOS)) {
        this.listaCertificado = resp.LISTACERTIFICADOS;
        if (this.listaCertificado.length == 0) {
          this.mostrarMensajeWarn("PERSONA NO POSEE CERTIFICADOS EMITIDOS")
        } else {
          if (this.tran === this.ctransaccionImpresion) {
            this.seleccionarMaxSecuencia();
          }
        }
      }
    }

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
    this.rqMantenimiento.tipomodulo = this.TIPOMODULO;
    if (this.tran === 609) {
      if (this.estaVacio(this.rqMantenimiento.coperacion)) {
        this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
        return;
      }
    }


    this.rqMantenimiento.cuentabasica = false;

    if (this.estaVacio(this.rqMantenimiento.cestatus)) {
      this.mostrarMensajeError('ESTADO REQUERIDO');
      return;
    }

    if (this.estaVacio(this.rqMantenimiento.cpersona)) {
      this.mostrarMensajeError('INFORMACION DE PERSONA REQUERIDA');
      return;
    }
    if (!this.validaCheck()) {
      this.mostrarMensajeError('COMPLETAR INFORMACION REQUERIDA');
      return;
    }

    if (!this.validarOpciones()) {
      this.mostrarMensajeError("SELECCIONE UNA OPCIÓN PARA GENERAR EL CERTIFICADO ")
      return;
    }

    this.llenarReporte();

    //this.rqMantenimiento.coperacionvista = this.mcampos.coperacionvista;

    if (this.tran == this.ctransaccionReimpresion || this.tran == this.ctransaccionImpresion) {
      this.rqMantenimiento.codigocertificado = this.codigocertificado.numerocertificado;
      this.rqMantenimiento.csucursalemision = this.codigocertificado.csucursalemision;
      this.rqMantenimiento.cagenciaemision = this.codigocertificado.cagenciaemision;
      this.rqMantenimiento.cpersona = this.codigocertificado.cpersona;
    }

    this.registro.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.mdatos.coperacion = this.mcampos.coperacion;


    this.rqMantenimiento.tieneCosto = true;

    this.rqMantenimiento.monto = this.total;

    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });
  }

  public validaCheck(): boolean {
    if (this.rqMantenimiento.vista || this.rqMantenimiento.plazo || this.rqMantenimiento.cartera) {
      return this.validartodos = true;
    } else {
      return this.validartodos = false;
    }
  }

  public validarOpciones(): boolean {
    let vistatitular = this.rqMantenimiento.vistatitular ? 1 : 0;
    let vistatutor = this.rqMantenimiento.vistatutor ? 1 : 0;
    let vistacotitular = this.rqMantenimiento.vistacotitular ? 1 : 0;
    let deudor = this.rqMantenimiento.carteradeudor ? 1 : 0;
    let codeudor = this.rqMantenimiento.carteracodeudor ? 1 : 0;
    let garante = this.rqMantenimiento.carteragarante ? 1 : 0;
    let plazotitular = this.rqMantenimiento.plazotitular ? 1 : 0;
    let plazobeneficiario = this.rqMantenimiento.plazobeneficiario ? 1 : 0;
    let plazocotitular = this.rqMantenimiento.plazocotitular ? 1 : 0;

    if (vistatitular == 0 &&
      vistatutor == 0 &&
      vistacotitular == 0 &&
      deudor == 0 &&
      codeudor == 0 &&
      garante == 0 &&
      plazotitular == 0 &&
      plazobeneficiario == 0 &&
      plazocotitular == 0) {
      return this.validaropcionesvarios = false;
    } else {
      return this.validaropcionesvarios = true;
    }
  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO [INFORMACION ADICIONAL]');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext: DtoMantenimiento = null) {
    const bytes = resp['reportebytefirmado'];
    if (resp.cod === 'OK' && bytes) {
      this.jasper.mostrarpdf = true;
      this.jasper.bytesPdf = bytes;
    }
    super.postCommitEntityBean(resp, dtoext);
  }


  ngDoCheck() {
  }

  /**Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovOperacionVista(): void {
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.showDialogPersona();
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionVistaSelec(reg: any): void {
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.coperacionvista = reg.registro.coperacion;

    this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
    this.rqMantenimiento.coperacion = reg.registro.coperacion;
    this.rqMantenimiento.cpersona = reg.registro.mcampos.cpersona;
    this.editable = true;
    this.consultarCosto();
  }


  /**Muestra lov de personas a la vista. */
  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.rqMantenimiento.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.editable = true;
      if (this.tran === this.ctransaccionReimpresion) {
        this.editable = false;
        this.consultaCertificados();
      } if (this.tran === this.ctransaccionImpresion) {
        this.consultaCertificados();
      } else {
        if (this.tran != 640)
          this.consultarCosto();
      }
    }
  }

  public consultaCertificados() {
    this.integerToFormatoFecha(parseInt(this.appService.dtoServicios.mradicacion.fcontable));
    let mfiltrosespaUnificacion = {};
    if (this.tran == 640) {
      mfiltrosespaUnificacion = {
        't.pk.cpersona=': this.rqMantenimiento.cpersona,
        'femision =': parseInt(this.appService.dtoServicios.mradicacion.fcontable),
        '(t.vistatitular = ': ' 1 or t.vistatutor =1 or t.vistacotitular = 1  or t.plazotitular = 1 or t.plazobeneficiario = 1 or t.plazocotitular = 1 or t.carteradeudor = 1 or t.carteracodeudor =1 or t.carteragarante = 1)',
        't.reversado =': "'N'  OR t.reversado IS NULL   ",
        't.tipo =': "'" + this.TIPOMODULO + "'"
      };
    } else {
      mfiltrosespaUnificacion = {
        't.pk.cpersona=': this.rqMantenimiento.cpersona,
        'femision =': parseInt(this.appService.dtoServicios.mradicacion.fcontable),
        't.reversado =': "'N'  OR t.reversado IS NULL   "
      };
    }
    const consultaCertificados = super.crearConsulta(' TperCertificados', 'Y', 't.pk', null, mfiltrosespaUnificacion);
    consultaCertificados.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.pk.csucursalemision');

    this.addConsultaPorAlias("LISTACERTIFICADOS", consultaCertificados);
    this.ejecutarConsultaCatalogos();
    super.consultar();
  }

  /**
* La consulta se ejecuta en lov de operaciones vista.
*/
  public manejarDatosLovOperacionVista(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
    this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
    this.mcampos.cmonedavista = resp.OPERACION.cmoneda;
    this.rqMantenimiento.cpersona = resp.OPERACION.cpersona;
    this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
    this.consultarCosto();
  }

  public consultarCosto() {
    this.calculaComision(0);
  }

  public calculaComision(monto: number) {

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CALCULARCOMISIONES';
    rqConsulta.coperacion = this.mcampos.coperacionvista;
    rqConsulta.cpersona = this.rqMantenimiento.cpersona;
    rqConsulta.cconcepto = 19;
    rqConsulta.monto = monto;
    rqConsulta.cmoneda = this.rqMantenimiento.cmoneda;
    rqConsulta.rubro = 1;
    if (this.tran === 21) {
      rqConsulta.cconcepto = 8;
      rqConsulta.cmoneda = 'USD';
    }

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          const lrubrosresp = resp.RUBROS;
          for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
              const item = this.lregistros[i];
              for (const j in lrubrosresp) {
                if (lrubrosresp.hasOwnProperty(j)) {
                  const itemresp = lrubrosresp[j];
                  if (item.rubro === itemresp.rubro) {
                    item.monto = itemresp.valor;
                  }
                }
              }
            }
          }
          this.sumaTotal();
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public sumaTotal() {
    this.total = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.monto) && !isNaN(item.monto) && (item.desabilitar)) {
          this.total += parseFloat(item.monto);
        }
      }
    }
    this.total = parseFloat(this.total.toFixed(2));
  }

  llenarTipoCertificado() {
    this.ltipoCertificado = [];
    this.ltipoCertificado.push({ label: '...', value: null });
    this.ltipoCertificado.push({ label: 'PRESTAMOS', value: 1 });
    this.ltipoCertificado.push({ label: 'POLIZA', value: 2 });
  }

  llenarEstadoCertificado() {
    this.lestadoCertificado = [];
    this.lestadoCertificado.push({ label: '...', value: null });
    this.lestadoCertificado.push({ label: 'TODOS', value: 'T' });
    this.lestadoCertificado.push({ label: 'VIGENTE', value: 'VIG' });
    this.lestadoCertificado.push({ label: 'CANCELADO', value: 'CAN' });
  }


  public manejaTodos(event: any): boolean {
    if (event.checked) {
      // vista
      this.vistaCamposVerdadero();
      // plazo
      this.plazoCamposVerdadero();
      // cartera
      this.carteraCamposVerdadero();
      // habilita editar opciones
      this.editavista = true;
      this.editaplazo = true;
      this.editacartera = true;
      return this.validartodos = true;
    } else {
      // vista
      this.vistaCamposFalso();
      // plazo
      this.plazoCamposFalso();
      // cartera
      this.carteraCamposFalso()
      // deshabilita editar opciones
      this.editavista = false;
      this.editaplazo = false;
      this.editacartera = false;
      return this.validartodos = false;
    }
  }

  public vistaCamposVerdadero() {
    this.rqMantenimiento.vista = true;
    this.rqMantenimiento.vistatitular = true;
    this.rqMantenimiento.vistatutor = true;
    this.rqMantenimiento.vistacotitular = true;
  }
  public vistaCamposFalso() {
    this.rqMantenimiento.vista = false;
    this.rqMantenimiento.vistatitular = false;
    this.rqMantenimiento.vistatutor = false;
    this.rqMantenimiento.vistacotitular = false;
  }
  public plazoCamposVerdadero() {
    this.rqMantenimiento.plazo = true;
    this.rqMantenimiento.plazotitular = true;
    this.rqMantenimiento.plazobeneficiario = true;
    this.rqMantenimiento.plazocotitular = true;
  }
  public plazoCamposFalso() {
    this.rqMantenimiento.plazo = false;
    this.rqMantenimiento.plazotitular = false;
    this.rqMantenimiento.plazobeneficiario = false;
    this.rqMantenimiento.plazocotitular = false;
  }
  public carteraCamposVerdadero() {
    this.rqMantenimiento.cartera = true;
    this.mcampos.cartera = true;
    this.rqMantenimiento.carteradeudor = true;
    this.rqMantenimiento.carteragarante = true;
    this.rqMantenimiento.carteracodeudor = true;
  }
  public carteraCamposFalso() {
    this.rqMantenimiento.cartera = false;
    this.rqMantenimiento.carteradeudor = false;
    this.rqMantenimiento.carteragarante = false;
    this.rqMantenimiento.carteracodeudor = false;
  }


  // habilita editar opciones vista
  public manejaEditaVista(event: any): boolean {
    if (event.checked) {
      return this.editavista = true;
    } else {
      return this.editavista = false;;
    }
  }

  // habilita editar opciones plazo
  public manejaEditaPlazo(event: any): boolean {
    if (event.checked) {
      return this.editaplazo = true;
    } else {
      return this.editaplazo = false;;
    }
  }

  // habilita editar opciones cartera
  public manejaEditaCartera(event: any): boolean {
    if (event.checked) {
      return this.editacartera = true;
    } else {
      return this.editacartera = false;;
    }
  }

  // selecciona opciones vista
  public manejaTodosVista(event: any): boolean {
    if (event.checked) {
      this.vistaCamposVerdadero();
      this.editavista = true;
      return this.validartodos = true;
    } else {
      this.editavista = false;
      this.vistaCamposFalso();
      return this.validartodos = false;
    }
  }

  // selecciona opciones plazo
  public manejaTodosPlazo(event: any): boolean {
    if (event.checked) {
      this.plazoCamposVerdadero();
      this.editaplazo = true;
      return this.validartodos = true;
    } else {
      this.plazoCamposFalso();
      this.editaplazo = false;
      return this.validartodos = false;
    }
  }

  // selecciona opciones cartera
  public manejaTodosCartera(event: any): boolean {
    if (event.checked) {
      this.carteraCamposVerdadero();
      this.editacartera = true;
      return this.validartodos = true;
    } else {
      this.carteraCamposFalso();
      this.editacartera = false;
      return this.validartodos = false;
    }
  }

  /**
     * seleccionarMaxSecuencia
     */
  public seleccionarMaxSecuencia() {
    const listaCertificadoAux = this.listaCertificado;
    var lisSecuencialCertificado: number[] = [];
    this.listaCertificado.forEach(data => {
      var reg = data.pk.numerocertificado.split('-');
      lisSecuencialCertificado.push(Number(reg[2]));
    });
    var maxSecuencial = Math.max(...lisSecuencialCertificado);
    this.listaCertificado = listaCertificadoAux.map((data) => {
      var reg = data.pk.numerocertificado.split('-');
      if (Number(reg[2]) === maxSecuencial) {
        this.certificadoSeleccionado = data;
        return data;
      }
    });
    this.listaCertificado = this.listaCertificado.filter(dato => {
      return dato !== undefined && dato !== '';
    });
    this.SeleccioneRegistro();
  }

  public SeleccioneRegistro() {
    if (this.grabo) {
      return;
    }

    this.vistaCamposFalso();
    this.carteraCamposFalso();
    this.plazoCamposFalso();
    let reg = this.certificadoSeleccionado;
    //this.rqMantenimiento.cestatus = reg.cestatus;
    this.rqMantenimiento.cestatus = reg.cestatus
    this.cliquearCertificados(reg);
    //this.codigocertificado = reg.pk;
    this.listaCertificado.forEach(certificado => {
      if (certificado.pk != reg.pk) {
        certificado.checked = false
      } else {
        certificado.checked = true;
      }
    });
  }

  public cliquearCertificados(reg) {
    this.codigocertificado = reg.pk;
    this.rqMantenimiento.vistacotitular = reg.vistacotitular;
    this.rqMantenimiento.vistatitular = reg.vistatitular;
    this.rqMantenimiento.vistatutor = reg.vistatutor;

    if (reg.vistacotitular || reg.vistatitular || reg.vistatutor) {
      this.rqMantenimiento.vista = true;
    }
    if (reg.vistacotitular && reg.vistatitular && reg.vistatutor) {
      this.mcampos.todosvista = true;
    }
    // Agregar parametros cartera
    this.rqMantenimiento.carteracodeudor = reg.carteracodeudor;
    this.rqMantenimiento.carteradeudor = reg.carteradeudor;
    this.rqMantenimiento.carteragarante = reg.carteragarante;
    if (reg.carteracodeudor || reg.carteradeudor || reg.carteragarante) {
      this.rqMantenimiento.cartera = true;
    }
    if (reg.carteracodeudor && reg.carteradeudor && reg.carteragarante) {
      this.mcampos.todoscartera = true;
    }
    // Agregar parametros plazo
    this.rqMantenimiento.plazobeneficiario = reg.plazobeneficiario;
    this.rqMantenimiento.plazocotitular = reg.plazocotitular;
    this.rqMantenimiento.plazotitular = reg.plazotitular;

    if (reg.plazobeneficiario || reg.plazocotitular || reg.plazotitular) {
      this.rqMantenimiento.plazo = true;
    }
    if (reg.plazobeneficiario && reg.plazocotitular && reg.plazotitular) {
      this.mcampos.todosplazo = true;
    }
    if (this.mcampos.todosplazo && this.mcampos.todoscartera && this.mcampos.todosvista) {
      this.mcampos.todos = true;
    }
    this.rqMantenimiento.comentariocertificado = reg.comentario;
  }
  descargarReporte(): void {
    if (this.estaVacio(this.rqMantenimiento.cestatus)) {
      this.mostrarMensajeError('ESTADO REQUERIDO');
      return;
    }

    if (this.jasper.bytesPdf == undefined || this.jasper.bytesPdf == null) {
      this.mostrarMensajeError("EJECUTE LA CONSULTA PARA VISUALIZAR EL REPORTE");
      return;
    }
    this.jasper.mostrarVisorDialogo = true;
    if (this.jasper.mostrarVisorDialogo) {
      this.jasper.mostrarDialogoGenerico = true;
    }
  }

  llenarReporte(): void {
    if (this.estaVacio(this.rqMantenimiento.cestatus)) {
      this.mostrarMensajeError('ESTADO REQUERIDO');
      return;
    }

    this.rqMantenimiento.nombreReporteJasper = '5/certificado_referencia_financiera.jasper';
    this.rqMantenimiento.nombreArchivo = 'CERTIFICADO REFERENCIA FINANCIERA';
    this.rqMantenimiento.requerido = 1 + '|int';
    this.rqMantenimiento.coperacionreporte = '0';
    this.rqMantenimiento.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
  }

}
