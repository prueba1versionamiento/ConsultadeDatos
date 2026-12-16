import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';

import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';


@Component({
  selector: 'app-score',
  templateUrl: '_score.html',
  standalone: true,
  imports: [SharedModule, TagModule, CardModule, JasperModule],
})
export class ScoreComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


  public mostralscore = false;
  public mostralscoremodal = false;
  calificacionScore: any = {};

  csolicitud = "";

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;


  dataApi =
    {
      "label": [{ "label": "", "value": {} }]
    };


  categorias: any[] = [];
  categoriaSeleccionada: any = null;
  totalGeneral: number = 0;
  totalDimension: number = 0
  resultado: any = "";

  totalScore: number = 85;
  verScore: number = 40;

  showButton: boolean = true;
  scoreColor = "";



  /* get scoreColor(): string {
     if (this.totalScore >= 70) return '#22c55e'; // Verde
     if (this.totalScore >= 40) return '#f59e0b'; // Amarillo/Naranja
     return '#ef4444'; // Rojo
   }*/

  /* get scoreLabel(): string {
     if (this.totalScore >= 70) return 'Excelente';
     if (this.totalScore >= 40) return 'Moderado';
     return 'Bajo';
   }*/

  /*get scoreTagSeverity(): 'success' | 'warning' | 'danger' {
    if (this.totalScore >= 70) return 'success';
    if (this.totalScore >= 40) return 'warning';
    return 'danger';
  }*/

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'SCORE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para la consulta de persona verificacion
  }

  actualizar() {
    // No existe para la consulta de persona verificacion
  }

  eliminar() {
    // No existe para la consulta de persona verificacion
  }

  cancelar() {
    // No existe para la consulta de persona verificacion
  }

  public selectRegistro(registro: any) {
    // No existe para la consulta de persona verificacion
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.mcampos.csolicitud === 0 || this.estaVacio(this.mcampos.csolicitud)) {
      return;
    }

    this.rqConsulta.mdatos.CODIGOCONSULTA = 'CONSULTASCORE';
    this.rqConsulta.csolicitud = this.mcampos.csolicitud;
    super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  consultarAnterior() {
  }

  consultarSiguiente() {
  }

  public fijarFiltrosConsulta() {
    // No existe para la consulta de persona verificacion
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (!this.estaVacio(resp.CalificacionScore)) {
      this.calificacionScore = resp.CalificacionScore;
      this.dataApi = this.calificacionScore.variables;
      this.resultado = this.calificacionScore.evaluacion;
      let evaluacionFinal = this.calificacionScore.evaluacionFinal;
      if (this.calificacionScore.evaluacion != undefined && !this.estaVacio(this.calificacionScore.evaluacion)) {
        this.mostralscore = true;
        this.scoreColor = this.calificacionScore.color;
        this.procesarDatos();
      }

    }

  }

  procesarDatos() {
    this.totalGeneral = 0;
    this.totalDimension = 0;
    // Transformamos el objeto en un Array para la tabla
    this.categorias = Object.entries(this.dataApi).map(([key, items]) => {
      // Calculamos la suma de este bloque
      let dimesion: any = items;

      const sumaBloque = dimesion.variables.reduce((acc, curr: any) => {
        const val = parseFloat(curr.peso);
        return isNaN(val) ? acc : acc + val;
      }, 0);

      this.totalGeneral += sumaBloque;
      this.totalDimension += dimesion.totalScore;
      return {
        titulo: key, // razon1, razon2, etc.
        datos: dimesion.variables,
        total: sumaBloque,
        totalDimension: dimesion.totalScore
      };
    });
  }
  // Fin CONSULTA *********************

  // Inicia CONSULTA VATALOGOS *********************
  consultarCatalogos(): any {
    ;
  }



  postQueryCatalogos(resp) {
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  public crearDtoMantenimiento() {

  }

  public postCommit(resp: any) {

  }


  descargarReporte(): void {

    this.jasper.nombreReporteJasper = '7/score_general.jasper';
    this.jasper.nombreArchivo = 'SCORE_DE_CREDITOS _' + this.mcampos.csolicitud;
    this.jasper.parametros.csolicitud = this.mcampos.csolicitud + '|long';


    this.jasper.generaReporteCore();
  }







}
