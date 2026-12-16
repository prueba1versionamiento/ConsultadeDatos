import { Component, OnInit, AfterViewInit, Input, DoCheck, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta, DtoMantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ImpresionService } from '../../../../../../../util/servicios/impresion.service';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ImprimirComponent } from '../../../../../../../util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-cuenta-basica',
  templateUrl: '_cuentaBasica.html',
  standalone: true,
  imports: [SharedModule, LovOperVistaComponent, LovPersonasComponent, JasperModule, ImprimirComponent],
})
export class CuentaBasicaComponent extends BaseComponent implements OnInit, AfterViewInit, DoCheck {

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
  public ctransaccionCuentaBasica = 1065;
  public listaCertificado = [];
  certificadoSeleccionado: any = null;
  public codigocertificado: any = {};
  public TIPOMODULO = 'CB'; //CUENTA BASICA

  constructor(router: Router, appService: AppService, public impresionService: ImpresionService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false, false);
    this.componentehijo = this;
  }

  @Input() totalActualiza: any;

  ngOnInit() {
    super.init();
    this.consultar();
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
    if (this.tran === this.ctransaccionReimpresion || this.tran === this.ctransaccionImpresion || this.tran === this.ctransaccionCuentaBasica) {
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

    if (this.estaVacio(this.rqMantenimiento.cpersona)) {
      this.mostrarMensajeError('INFORMACION DE PERSONA REQUERIDA');
      return;
    }

    this.llenarReporte();
    this.registro.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.mdatos.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.vistatitular = true;
    this.rqMantenimiento.vistatutor = true;
    this.rqMantenimiento.vistacotitular = true;

    this.rqMantenimiento.plazotitular = false;
    this.rqMantenimiento.plazobeneficiario = false;
    this.rqMantenimiento.plazocotitular = false;

    this.rqMantenimiento.carteradeudor = false;
    this.rqMantenimiento.carteracodeudor = false;
    this.rqMantenimiento.carteragarante = false;

    if (this.tran == this.ctransaccionReimpresion || this.tran == this.ctransaccionImpresion) {
      this.rqMantenimiento.codigocertificado = this.codigocertificado.numerocertificado;
      this.rqMantenimiento.csucursalemision = this.codigocertificado.csucursalemision;
      this.rqMantenimiento.cagenciaemision = this.codigocertificado.cagenciaemision;
      this.rqMantenimiento.cpersona = this.codigocertificado.cpersona;
    }

    this.rqMantenimiento.tieneCosto = false;
    this.rqMantenimiento.monto = this.total;

    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    //super.grabar();
    super.grabar({ multiplecommit: false });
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
      //this.editable = false;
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
    if (this.tran !== this.ctransaccionCuentaBasica) {
      this.consultarCosto();
    }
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
      if (this.tran === this.ctransaccionCuentaBasica) {
        return;
      }
      if (this.tran === this.ctransaccionReimpresion) {
        this.editable = false;
        this.consultaCertificados();
      } if (this.tran === this.ctransaccionImpresion) {
        this.consultaCertificados();
      } else {
        if (this.tran !== 640)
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
    if (this.tran !== this.ctransaccionCuentaBasica) {
      this.consultarCosto();
    }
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

    let reg = this.certificadoSeleccionado;
    this.rqMantenimiento.cestatus = reg.cestatus;
    //this.cliquearCertificados(reg);
    this.codigocertificado = reg.pk;
    this.listaCertificado.forEach(certificado => {
      if (certificado.pk != reg.pk) {
        certificado.checked = false
      } else {
        certificado.checked = true;
      }
    });
  }

  descargarReporte(): void {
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
    this.rqMantenimiento.nombreReporteJasper = '5/certificado_relacion_financiera_cta_basica.jasper';
    this.rqMantenimiento.nombreArchivo = 'CERTIFICADO CUENTA BASICA';
    this.rqMantenimiento.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
    this.rqMantenimiento.requerido = 1 + '|int';
    this.rqMantenimiento.basicatutor = true;
    this.rqMantenimiento.basicacotitular = true;
    this.rqMantenimiento.basicatitular = true;
    this.rqMantenimiento.coperacionreporte = '0';
  }

}
