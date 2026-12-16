import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaNaturalComponent } from '@cima/modulos/personas/creacionnaturales/submodulos/infgeneral/componentes/_personaNatural.component';
import { AccionesCabeceraComponent } from '../../../../util/shared/componentes/accionesCabecera.component';
import { InformacionGeneralComponent } from '@cima/modulos/personas/creacionnaturales/submodulos/infgeneral/componentes/_informacionGeneral.component';
import { SelectItem } from 'primeng/api';
import { LoteResultadoGeneralComponent } from '../submodulos/loteresultadogeneral/componentes/_loteResultadoGeneral.component';
import { LoteResultadoIndividualComponent } from '../submodulos/loteresultadoindividual/componentes/_loteResultadoIndividual.component';
import { LoteResultadoAgrupadoComponent } from '../submodulos/loteresultadoagrupado/componentes/_loteResultadoAgrupado.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';

@Component({
  selector: 'app-consulta-ejecucion',
  templateUrl: 'consultaEjecucionLote.html',
  standalone: false
})
export class ConsultaEjecucionLoteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LoteResultadoGeneralComponent, { static: false })
  loteResultadoGeneralComponent: LoteResultadoGeneralComponent;

  @ViewChild(LoteResultadoAgrupadoComponent, { static: false })
  loteResultadoAgrupadoComponent: LoteResultadoAgrupadoComponent;

  @ViewChild(LoteResultadoIndividualComponent, { static: false })
  loteResultadoIndividualComponent: LoteResultadoIndividualComponent;

  @ViewChild(PersonaNaturalComponent, { static: true })
  personaNaturalComponent: PersonaNaturalComponent;


  @ViewChild(InformacionGeneralComponent, { static: false })
  informacionGeneralComponent: InformacionGeneralComponent;

  @ViewChild(AccionesCabeceraComponent, { static: true })
  private accionCabezeraComponte: AccionesCabeceraComponent;


  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  public mostrarGrabar = true;
  public mostrarDatos = false;

  fproceso: any;

  index = 0;
  paginaInicio: number;
  numeroRegistros: number;
  idSecuencial: any;

  public tipoprocesado: SelectItem[];

  valorEstaticoLote: SelectItem = { label: 'Servicio Web Pos', value: 'Servicio Web Pos' };
  selectedEstadoValue: string = this.mcampos.procesado ? "Todos" : "Lista para procesar";

  public llote: SelectItem[] = [{ label: 'Servicio Web Pos', value: "1" }];
  public estadoFactura: SelectItem[] = [
    { label: 'Todos', value: "Todos" },
    { label: 'Fallidas', value: "Fallidas" },
    { label: 'Lista para procesar', value: "Lista para procesar" },
    { label: 'Autorizada', value: "Autorizada" },
    { label: 'Procesando', value: "Procesando" },
    { label: 'Rechazada', value: "Rechazada" }
  ];

  public estadoFacturaIndividual: SelectItem[] = [
    { label: 'Fallidas', value: "Fallidas" },
    { label: 'Lista para procesar', value: "Lista para procesar" },
    { label: 'Autorizada', value: "Autorizada" },
    { label: 'Procesando', value: "Procesando" },
    { label: 'Rechazada', value: "Rechazada" }
  ];

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'ABSTRACT', 'DEFINICIONLOTES', false, false); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    this.paginaInicio = 0;
    this.numeroRegistros = 50;
    super.init(this.formFiltros);
    this.setEstadoPredeterminado();
  }


  crearNuevo() {// primero crea un registro
    // No existe para el padre
  }
  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
    }
  }

  actualizar() { // Cuando doy confirmar se ejecuta
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }
  onOptionClick(event: any) {
    if (event.option.value !== this.mcampos.procesado) {
      this.mcampos.procesado = event.option.value;
    }
  }

  ngAfterViewInit() {
    this.mcampos.procesado = false;

    this.tipoprocesado = [];
    this.tipoprocesado.push({ label: 'Lote', value: true });
    this.tipoprocesado.push({ label: 'Individual', value: false });
    this.route['queryParams'].subscribe((p: any) => {
      if (!this.esTabActual()) {
        return;
      }
      if (!this.estaVacio(p.cpersona)) {
        this.mcampos.identificacion = p.identificacion;
        this.mcampos.npersona = p.npersona;
        this.consultar();
      }
    });
  }

  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTASWFACTURACION';
    this.rqConsulta.tipoEstado = this.selectedEstadoValue;

    if (this.fproceso == null) {
      this.mostrarMensajeError('SELECCIONE ALGUNA FECHA');
      return;
    }

    if (this.selectedEstadoValue == null) {
      this.mostrarMensajeError('SELECCIONE ALGUN ESTADO');
      return;
    }

    if (this.mcampos.procesado) { // Consulta por lote
      this.rqConsulta.tipoConsulta = 1;
      this.rqConsulta.flote = this.fechaToInteger(this.fproceso);
      this.rqConsulta.pageNumber = this.paginaInicio;
      this.rqConsulta.pageSize = this.numeroRegistros;

    } else { // Consulta individual.
      if (this.mcampos.npersona == null) {
        this.mostrarMensajeError('SELECCIONE ALGUN  USUARIO');
        return;
      }
      this.rqConsulta.tipoConsulta = 2;
      this.rqConsulta.flote = this.fechaToString(this.fproceso);
      this.rqConsulta.usuario = this.mcampos.npersona;
      this.rqConsulta.identificacion = this.mcampos.identificacion;
    }

    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }


  public llenarServicios(llote: any, pListaResp = true, componente = null): any {
    componente.valorEstaticoLote.label = "Servicio web pos";
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (!this.mcampos.procesado) {
      this.loteResultadoIndividualComponent.postQuery(resp, this.idSecuencial);
    } else {
      this.loteResultadoGeneralComponent.postQuery(resp, this.fproceso, this.paginaInicio, this.numeroRegistros, 1, this.selectedEstadoValue);
      this.loteResultadoAgrupadoComponent.postQuery(resp, this.fproceso, this.paginaInicio, this.numeroRegistros, 1, this.selectedEstadoValue);

    }

  }
  // Fin CONSULTA *********************

  handleChange(e) {
    this.index = e.index;
  }


  setEstadoPredeterminado() {
    const estadoPredeterminado = this.estadoFactura.find(estado => estado.value === "Lista para procesar");
    if (estadoPredeterminado) {
      this.selectedEstadoValue = estadoPredeterminado.value;
    }
  }
  onEstadoChange(event) {//evento que captura el cambio de eleccion
    this.selectedEstadoValue = event.value;
  }
}
